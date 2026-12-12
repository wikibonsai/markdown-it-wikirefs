import type MarkdownIt from 'markdown-it';
import type Token from 'markdown-it/lib/token';
import type StateInline from 'markdown-it/lib/rules_inline/state_inline';
import type StateCore from 'markdown-it/lib/rules_core/state_core';

import * as kernel from '@wikibonsai/kernel-contract';
import * as twine from '@wikibonsai/twine-utils';
import * as wikirefs from '@wikibonsai/wikirefs';

import type { WikiEmbedsOptions } from '../util/types';


/** registers the wikiembed rules and their embed renderers (note and media) */
export const wikiembeds = (md: MarkdownIt, opts: WikiEmbedsOptions): void => {

  // rulers

  // the inline rule runs before 'wikilink' so the leading `!` is consumed here.
  const wikiLinkRule: any = md.block.ruler.getRules(kernel.TERM.SOURCE.WIKI.LINK);
  if (wikiLinkRule.length === 0) {
    md.inline.ruler.before('link', kernel.TERM.SOURCE.WIKI.EMBED, wikiembed);
  } else {
    md.inline.ruler.before(
      kernel.TERM.SOURCE.WIKI.LINK,
      kernel.TERM.SOURCE.WIKI.EMBED,
      wikiembed,
    );
  }
  // core rule: hoist embeds (standalone + mid-text) out of paragraphs to block level
  md.core.ruler.push('wikiembed_hoist', wikiembed_hoist_rule);
  // render
  md.renderer.rules.metadata_wikiembed              = metadata_wikiembed;
  md.renderer.rules.wikiembed_open                  = wikiembed_open;
  md.renderer.rules.wikiembed_close                 = wikiembed_close;
  // body
  md.renderer.rules.wikiembed_content_body_media    = wikiembed_content_body_media;
  // markdown
  // title
  md.renderer.rules.wikiembed_title_open            = wikiembed_title_open;
  md.renderer.rules.wikiembed_title_body            = wikiembed_title_body;
  md.renderer.rules.wikiembed_title_close           = wikiembed_title_close;
  // link
  md.renderer.rules.wikiembed_link_open             = wikiembed_link_open;
  md.renderer.rules.wikiembed_link_body             = wikiembed_link_body;
  md.renderer.rules.wikiembed_link_close            = wikiembed_link_close;
  // content
  md.renderer.rules.wikiembed_content_open          = wikiembed_content_open;
  md.renderer.rules.wikiembed_content_body_md       = wikiembed_content_body_md;
  md.renderer.rules.wikiembed_content_close         = wikiembed_content_close;
  // mid-text embed rendered as inline token (will be hoisted to block by core rule)
  md.renderer.rules.wikiembed_link_inline           = wikiembed_link_inline;

  // rulers

  // inline rule: every embed (standalone or mid-text) -> a wikiembed_link_inline token.
  // the core hoist rule promotes it out of its paragraph to a block <article>/<figure>.
  function wikiembed(state: StateInline, silent: boolean): boolean {
    const srcText: string = state.src.substring(state.pos);
    // process match info
    const match: RegExpExecArray | null = wikirefs.RGX.WIKI.EMBED.exec(srcText);
    if ((match == null) || (match.length < 1) || (match.index !== 0)) {
      return false;
    }
    if (silent) { return false; }

    const matchText    : string             = match[0];
    const filenameText : string             = match[1];
    const headerText   : string | undefined = match[2];
    const labelText    : string | undefined = match[3];

    const token: Token = state.push('wikiembed_link_inline', '', 0);
    token.attrSet('filename', filenameText);
    token.content = matchText;
    if (headerText !== undefined && headerText.length > 0) {
      token.attrSet('header', headerText);
    }
    if (labelText !== undefined && labelText.length > 0) {
      token.attrSet('label', labelText);
    }
    // metadata is emitted by the core hoist rule (which owns the block article the embed
    // becomes); emitting it here too would double-fire addEmbed AND leave an orphaned
    // metadata token that the hoist wraps in a stray <p></p>.

    // continue; increment position
    state.pos += matchText.length;

    return true;
  }

  // core rule: a paragraph holding a wikiembed_link_inline splits into [p]? [embed block] [p]?
  // empty or whitespace-only text runs produce no <p>; punctuation-only runs do.
  function wikiembed_hoist_rule(state: StateCore): void {
    const tokens: Token[] = state.tokens;
    let i: number = 0;
    while (i < tokens.length) {
      // look for paragraph triples
      if (
        tokens[i].type !== 'paragraph_open' ||
        !tokens[i + 1] || tokens[i + 1].type !== 'inline' ||
        !tokens[i + 2] || tokens[i + 2].type !== 'paragraph_close'
      ) {
        i++;
        continue;
      }
      const inlineTok: Token = tokens[i + 1];
      const children: Token[] = inlineTok.children || [];
      // check if any child is a wikiembed_link_inline
      const embedIdx: number = children.findIndex((c: Token) => c.type === 'wikiembed_link_inline');
      if (embedIdx < 0) {
        i += 3;
        continue;
      }
      // found one — build replacement tokens
      const replacement: Token[] = [];

      // paragraph tokens from a child slice; trims the softbreaks and whitespace left at the split
      const makePara = (slice: Token[]): Token[] => {
        // trim leading/trailing softbreak tokens
        let start: number = 0;
        let end: number = slice.length;
        while (start < end && slice[start].type === 'softbreak') { start++; }
        while (end > start && slice[end - 1].type === 'softbreak') { end--; }
        // deep-copy the slice so we don't mutate the original children array
        const trimmed: Token[] = slice.slice(start, end).map((t: Token) => {
          const copy: Token = new state.Token(t.type, t.tag, t.nesting);
          copy.content = t.content;
          copy.children = t.children;
          copy.attrs = t.attrs ? t.attrs.slice() : null;
          copy.level = t.level;
          copy.map = t.map;
          copy.markup = t.markup;
          copy.meta = t.meta;
          copy.block = t.block;
          copy.hidden = t.hidden;
          copy.info = t.info;
          return copy;
        });
        if (trimmed.length === 0) { return []; }
        // trim trailing whitespace from the last text token (split creates a trailing space)
        const last: Token = trimmed[trimmed.length - 1];
        if (last.type === 'text') { last.content = last.content.trimEnd(); }
        // trim leading whitespace from the first text token (split creates a leading space)
        const first: Token = trimmed[0];
        if (first.type === 'text') { first.content = first.content.trimStart(); }
        // check if all content is now empty/whitespace
        const isWhitespace: boolean = trimmed.every(
          (t: Token) => (t.type === 'text' || t.type === 'softbreak') && t.content.trim() === '',
        );
        if (isWhitespace) { return []; }
        const pOpen: Token = new state.Token('paragraph_open', 'p', 1);
        pOpen.map = tokens[i].map;
        pOpen.block = true;
        const pInline: Token = new state.Token('inline', '', 0);
        pInline.content = '';
        pInline.children = trimmed;
        pInline.block = true;
        const pClose: Token = new state.Token('paragraph_close', 'p', -1);
        pClose.block = true;
        return [pOpen, pInline, pClose];
      };

      // helper: build the full block embed token sequence from a wikiembed_link_inline token
      const makeEmbedBlock = (embedToken: Token): Token[] => {
        const filename: string = embedToken.attrGet('filename') || '';
        const header: string | null = embedToken.attrGet('header');
        const label: string | null = embedToken.attrGet('label');
        const out: Token[] = [];
        // open
        const openTok: Token = new state.Token(
          'wikiembed_open',
          kernel.TERM.SOURCE.WIKI.EMBED,
          0,
        );
        openTok.attrSet('filename', filename);
        if (header) { openTok.attrSet('header', header); }
        out.push(openTok);
        // body
        if (wikirefs.isMedia(filename)) {
          const mediaTok: Token = new state.Token(
            'wikiembed_content_body_media',
            kernel.TERM.SOURCE.WIKI.EMBED,
            0,
          );
          mediaTok.attrSet('filename', filename);
          if (header) { mediaTok.attrSet('header', header); }
          if (label) { mediaTok.attrSet('label', label); }
          out.push(mediaTok);
        } else {
          // title
          const titleOpen: Token = new state.Token(
            'wikiembed_title_open',
            kernel.TERM.SOURCE.WIKI.EMBED,
            0,
          );
          out.push(titleOpen);
          const titleBody: Token = new state.Token(
            'wikiembed_title_body',
            kernel.TERM.SOURCE.WIKI.EMBED,
            0,
          );
          titleBody.attrSet('filename', filename);
          if (header) { titleBody.attrSet('header', header); }
          out.push(titleBody);
          const titleClose: Token = new state.Token(
            'wikiembed_title_close',
            kernel.TERM.SOURCE.WIKI.EMBED,
            0,
          );
          out.push(titleClose);
          // link
          const linkOpen: Token = new state.Token(
            'wikiembed_link_open',
            kernel.TERM.SOURCE.WIKI.EMBED,
            0,
          );
          linkOpen.attrSet('filename', filename);
          if (header) { linkOpen.attrSet('header', header); }
          out.push(linkOpen);
          const linkBody: Token = new state.Token(
            'wikiembed_link_body',
            kernel.TERM.SOURCE.WIKI.EMBED,
            0,
          );
          linkBody.attrSet('filename', filename);
          out.push(linkBody);
          const linkClose: Token = new state.Token(
            'wikiembed_link_close',
            kernel.TERM.SOURCE.WIKI.EMBED,
            0,
          );
          out.push(linkClose);
          // content
          const contentOpen: Token = new state.Token(
            'wikiembed_content_open',
            kernel.TERM.SOURCE.WIKI.EMBED,
            0,
          );
          out.push(contentOpen);
          const contentBody: Token = new state.Token(
            'wikiembed_content_body_md',
            kernel.TERM.SOURCE.WIKI.EMBED,
            0,
          );
          contentBody.attrSet('filename', filename);
          if (header) { contentBody.attrSet('header', header); }
          out.push(contentBody);
          const contentClose: Token = new state.Token(
            'wikiembed_content_close',
            kernel.TERM.SOURCE.WIKI.EMBED,
            0,
          );
          out.push(contentClose);
        }
        // close
        const closeTok: Token = new state.Token(
          'wikiembed_close',
          kernel.TERM.SOURCE.WIKI.EMBED,
          0,
        );
        closeTok.attrSet('filename', filename);
        if (header) { closeTok.attrSet('header', header); }
        out.push(closeTok);
        // metadata
        if (opts.addEmbed) {
          const metaTok: Token = new state.Token(
            'metadata_wikiembed',
            kernel.TERM.SOURCE.WIKI.EMBED,
            0,
          );
          metaTok.attrSet('filename', filename);
          if (header) { metaTok.attrSet('header', header); }
          out.push(metaTok);
        }
        return out;
      };

      // build: text-before para, embed block, text-after para
      const beforeChildren: Token[] = children.slice(0, embedIdx);
      const afterChildren: Token[]  = children.slice(embedIdx + 1);

      replacement.push(...makePara(beforeChildren));
      replacement.push(...makeEmbedBlock(children[embedIdx]));
      replacement.push(...makePara(afterChildren));

      // splice the 3 original tokens out, insert replacement
      tokens.splice(i, 3, ...replacement);
      // don't advance i — re-scan from same position (might be another embed in afterChildren)
    }
  }

  // render

  // note (markdown) embeds -> <article class="embed-wrapper"> holding title, link icon, content
  // (the full shape is pinned in wikirefs-spec)

  // media embeds (audio, img, video) -> a block <figure>:
  //
  // <figure class="embed-media" src="audio.mp3" alt="audio.mp3">
  //   <audio class="embed-audio" controls type="audio/mp3" src="/tests/fixtures/audio.mp3"></audio>
  // </figure>

  function metadata_wikiembed(
    tokens: Token[],
    index: number,
    mdOpts: MarkdownIt.Options,
    env?: any,
  ): string {
    const token: Token | null = tokens[index];
    if (token === null) { return 'token error'; }
    // don't let 'linktype' be 'null' -- untyped wikiembeds have empty strings for 'linktype'
    const filename: string | null = token.attrGet('filename');
    const header: string | null = token.attrGet('header');
    if ((filename !== null) && opts.addEmbed) {
      opts.addEmbed(env, filename, header ?? undefined);
    }
    return '';
  }

  // embed

  function wikiembed_open(tokens: Token[], index: number): string {
    // load
    const token: Token | null = tokens[index];
    const filename : string | null = token.attrGet('filename');
    if (filename === null) { return 'filename error'; }
    // render
    if (wikirefs.isMedia(filename)) {
      return '';
    } else {
      return `<article class="${opts.cssNames.embedWrapper}">\n`;
    }
  }

  // title

  function wikiembed_title_open(): string {
    return `<div class="${opts.cssNames.embedTitle}">\n`;
  }

  function wikiembed_title_body(
    tokens: Token[],
    index: number,
    mdOpts: MarkdownIt.Options,
    env?: any,
  ): string {
    // load
    const token: Token | null = tokens[index];
    if (token === null) { return 'token error'; }
    const filename : string | null = token.attrGet('filename');
    const header    : string | null = token.attrGet('header');
    if (filename === null) { return 'filename error'; }
    let htmlHref: string | undefined = opts.resolveHtmlHref(env, filename);
    /* eslint-disable @stylistic/max-len */
    const htmlText: string | undefined = opts.resolveHtmlText(env, filename) ? opts.resolveHtmlText(env, filename) : filename;
    const doctype: string | undefined  = opts.resolveDocType                 ? opts.resolveDocType(env, filename)  : '';
    /* eslint-enable @stylistic/max-len */
    // render
    if (htmlHref === undefined) {
      return `<a class="${opts.cssNames.wiki} ${opts.cssNames.embed} ${opts.cssNames.invalid}">\n`
           +   `${twine.escapeHTML(htmlText ?? filename)}\n`
           + '</a>\n';
    } else {
      if (header !== null && header.length > 0) {
        htmlHref = htmlHref + '#' + twine.slugify(header);
      }
      // build css string
      const cssClassArray: string[] = [];
      cssClassArray.push(opts.cssNames.wiki);
      cssClassArray.push(opts.cssNames.embed);
      // '<doctype>'
      if ((doctype !== null) && (doctype !== undefined) && (doctype.length !== 0)) {
        const docTypeSlug: string = twine.slugify(doctype);
        cssClassArray.push(opts.cssNames.doctype + docTypeSlug);
      }
      const css: string = cssClassArray.join(' ');
      // note-derived href + text -- escape at the render boundary
      const href: string = twine.escapeHTML(opts.baseUrl + htmlHref);
      return `<a class="${css}"`
           +   ` href="${href}"`
           +   ` data-href="${href}">\n`
           +     `${twine.escapeHTML(htmlText ?? filename)}\n`
           + '</a>\n';
    }
  }

  function wikiembed_title_close(): string {
    return '</div>\n';
  }

  // link

  function wikiembed_link_open(
    tokens: Token[],
    index: number,
    mdOpts: MarkdownIt.Options,
    env?: any,
  ): string {
    // load
    const token: Token | null = tokens[index];
    const invalidOpen: string = `<div class="${opts.cssNames.embedLink}">\n`
                              +   `<a class="${opts.cssNames.embedLinkIcon} ${opts.cssNames.invalid}">\n`;
    if (token === null) { return invalidOpen; }
    const filename: string | null = token.attrGet('filename');
    const header: string | null = token.attrGet('header');
    if (filename === null) { return invalidOpen; }
    // render
    let htmlHref: string | undefined = opts.resolveHtmlHref(env, filename);
    // invalid
    if (htmlHref === undefined) {
      return invalidOpen;
    // valid
    } else {
      if (header !== null && header.length > 0) {
        htmlHref = htmlHref + '#' + twine.slugify(header);
      }
      const href: string = twine.escapeHTML(opts.baseUrl + htmlHref);
      return `<div class="${opts.cssNames.embedLink}">\n`
           +   `<a class="${opts.cssNames.embedLinkIcon}"`
           +     ` href="${href}"`
           +     ` data-href="${href}">\n`;
    }
  }

  function wikiembed_link_body(tokens: Token[], index: number): string {
    const token: Token | null = tokens[index];
    // error
    if (token === null) { return 'token error'; }
    return `<i class="${opts.cssNames.linkIcon}">`
         + '</i>\n';
  }

  function wikiembed_link_close(): string {
    return '</a>\n'
         + '</div>\n';
  }

  // content

  function wikiembed_content_open(): string {
    return `<div class="${opts.cssNames.embedContent}">\n`;
  }

  function wikiembed_content_body_md(
    tokens: Token[],
    index: number,
    mdOpts: MarkdownIt.Options,
    env?: any,
  ): string {
    // load
    const token: Token | null = tokens[index];
    if (token === null) { return 'token error'; }
    const filename : string | null = token.attrGet('filename');
    if (filename === null) { return opts.embeds.errorContent + '\'' + filename + '\''; }
    const hText: string | null = token.attrGet('header');
    const htmlContent: string | undefined = opts.resolveEmbedContent(
      env,
      filename,
      hText ?? undefined,
    );
    // render
    token.content = htmlContent ? htmlContent : opts.embeds.errorContent + '\'' + filename + '\'';
    // exactly one trailing newline (a raw sentinel like 'cycle detected' has none)
    return token.content.replace(/\n+$/, '') + '\n';
  }

  function wikiembed_content_body_media(
    tokens: Token[],
    index: number,
    mdOpts: MarkdownIt.Options,
    env?: any,
  ): string {
    // load
    const token: Token | null = tokens[index];
    if (token === null) { return 'token error'; }
    const filename: string | null = token.attrGet('filename');
    if (filename === null) { return 'filename error'; }
    // note-derived strings land in attributes/text -- escape at the render boundary
    const filenameSlug: string = twine.escapeHTML(filename.trim().toLowerCase().replace(/ /g, '-'));
    const rawHref: string | undefined = opts.resolveHtmlHref(env, filename);
    const htmlHref: string | undefined = (rawHref !== undefined)
                                       ? twine.escapeHTML(rawHref)
                                       : undefined;
    const mediaExt: string = twine.extname(filename).toLowerCase();
    const mime: string = twine.extname(filename).replace('.', '').toLowerCase();
    const label: string | null = token.attrGet('label');
    const caption: string = label
                          ? '<figcaption>'
                          +   twine.escapeHTML(label)
                          + '</figcaption>\n'
                          : '';
    // render: open <figure>
    let content: string = `<figure class="${opts.cssNames.embedMedia}"`
                        +   ` src="${filenameSlug}"`
                        +   ` alt="${filenameSlug}">\n`;
    // PDF
    if (mediaExt === twine.PDF_EXT) {
      const pdfSrc: string = htmlHref ?? '';
      content += `<object class="${opts.cssNames.embedPDF}"`
               +   ` data="${pdfSrc}"`
               +   ' type="application/pdf">\n';
      content += `<a href="${pdfSrc}">`
               +   filenameSlug
               + '</a>\n';
      content += '</object>\n';
    // audio
    } else if (twine.AUDIO_EXTS.has(mediaExt)) {
      content += htmlHref
               ? `<audio class="${opts.cssNames.embedAudio}" controls type="audio/${mime}"`
               +   ` src="${htmlHref}">`
               + '</audio>\n'
               : `<audio class="${opts.cssNames.embedAudio}" controls type="audio/${mime}">`
               + '</audio>\n';
    // image (with alt attribute)
    } else if (twine.IMAGE_EXTS.has(mediaExt)) {
      content += htmlHref
               ? `<img class="${opts.cssNames.embedImage}" src="${htmlHref}"`
               +   ` alt="${filenameSlug}">\n`
               : `<img class="${opts.cssNames.embedImage}" alt="${filenameSlug}">\n`;
    // video
    } else if (twine.VIDEO_EXTS.has(mediaExt)) {
      content += htmlHref
               ? `<video class="${opts.cssNames.embedVideo}" controls type="video/${mime}"`
               +   ` src="${htmlHref}">`
               + '</video>\n'
               : `<video class="${opts.cssNames.embedVideo}" controls type="video/${mime}">`
               + '</video>\n';
    } else {
      // note: this is probably not technically possible (due to 'wikirefs.isMedia()' check)
      content += 'media error\n';
    }
    // caption (media only — before closing </figure>)
    content += caption;
    content += '</figure>\n';
    token.content = content;
    return token.content;
  }

  function wikiembed_content_close(): string {
    return '</div>\n';
  }

  function wikiembed_close(tokens: Token[], index: number): string {
    // load
    const token: Token | null = tokens[index];
    const filename : string | null = token.attrGet('filename');
    if (filename === null) { return 'filename error'; }
    // media <figure> closes in wikiembed_content_body_media; note embeds close <article>
    if (wikirefs.isMedia(filename)) {
      return '';
    } else {
      return '</article>\n';
    }
  }

  // an embed token the hoist rule did not reach (outside a paragraph) renders as a wiki link

  function wikiembed_link_inline(
    tokens: Token[],
    index: number,
    mdOpts: MarkdownIt.Options,
    env?: any,
  ): string {
    const token: Token | null = tokens[index];
    if (token === null) { return 'token error'; }
    const filename: string | null = token.attrGet('filename');
    if (filename === null) { return 'filename error'; }
    const header: string | null = token.attrGet('header');
    let htmlHref: string | undefined = opts.resolveHtmlHref(env, filename);
    const htmlText: string | undefined = opts.resolveHtmlText(env, filename)
                                       ? opts.resolveHtmlText(env, filename)
                                       : filename;
    const doctype: string | undefined = opts.resolveDocType
                                      ? opts.resolveDocType(env, filename)
                                      : '';
    // invalid -> raw display (matches wikilink)
    if (htmlHref === undefined) {
      return `<a class="${opts.cssNames.wiki} ${opts.cssNames.link} ${opts.cssNames.invalid}">`
           +   `${twine.escapeHTML(token.content)}`
           + '</a>';
    }
    // valid -> wiki link
    if (header !== null && header.length > 0) {
      htmlHref = htmlHref + '#' + twine.slugify(header);
    }
    const cssClassArray: string[] = [];
    cssClassArray.push(opts.cssNames.wiki);
    cssClassArray.push(opts.cssNames.link);
    if ((doctype !== null) && (doctype !== undefined) && (doctype.length !== 0)) {
      const docTypeSlug: string = twine.slugify(doctype);
      cssClassArray.push(opts.cssNames.doctype + docTypeSlug);
    }
    const css: string = cssClassArray.join(' ');
    // note-derived href + text -- escape at the render boundary
    const href: string = twine.escapeHTML(opts.baseUrl + htmlHref);
    return `<a class="${css}"`
         +   ` href="${href}"`
         +   ` data-href="${href}">`
         +     `${twine.escapeHTML(htmlText ?? filename)}`
         + '</a>';
  }
};
