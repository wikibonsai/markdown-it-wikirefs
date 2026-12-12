import type MarkdownIt from 'markdown-it';
import type Token from 'markdown-it/lib/token';
import type StateInline from 'markdown-it/lib/rules_inline/state_inline';

import * as kernel from '@wikibonsai/kernel-contract';
import * as twine from '@wikibonsai/twine-utils';
import * as wikirefs from '@wikibonsai/wikirefs';

import type { WikiLinksOptions } from '../util/types';


/** registers the wikilink inline rule and its link renderers */
export const wikilinks = (md: MarkdownIt, opts: WikiLinksOptions): void => {

  // rulers
  md.inline.ruler.after('link', kernel.TERM.SOURCE.WIKI.LINK, wikilink);
  // render
  md.renderer.rules.metadata_wikilink = metadata_wikilink;
  md.renderer.rules.wikilink_open     = wikilink_open;
  md.renderer.rules.wikilink_body     = wikilink_body;
  md.renderer.rules.wikilink_close    = wikilink_close;

  // rulers

  function wikilink(state: StateInline, silent: boolean): boolean {
    const srcText: string = state.src.substring(state.pos);

    // process match info
    const match: RegExpExecArray | null = wikirefs.RGX.WIKI.LINK.exec(srcText);
    if ((match == null) || (match.length < 1) || (match.index !== 0)) {
      return false;
    }
    // uncomment in case of skip wikiembeds
    // const embedChar: string = state.src.substring(state.pos - 1, state.pos);
    // if (embedChar === '!') {
    //   return false;
    // }
    const matchText      : string        = match[0];
    const linkTypeText   : string | null = match[1] ? match[1].trim() : match[1];
    const filenameText   : string        = match[2];
    const headerText     : string | undefined = match[3];
    const labelText      : string | null = match[4] ?? null;

    // handle early kick-out if we've hit a stop-char early //
    //  untyped
    if (!linkTypeText && srcText[0] !== '[') {
      return false;
    }
    //  typed
    if (linkTypeText && srcText[0] !== ':') {
      return false;
    }

    // "Don't run any pairs in validation mode":
    // 'silent' is used when this rule is being checked against
    // in another rule to see whether or not the other rule should
    // kick out for this (or some other) one. return 'true' to
    // signify that the kick out should happen
    if (silent) {
      return false;
    }

    let token: Token;

    // open //
    token = state.push('wikilink_open', kernel.TERM.SOURCE.WIKI.LINK, 0);
    token.attrSet('filename', filenameText);
    if (linkTypeText !== null && linkTypeText !== undefined && linkTypeText.length !== 0) {
      token.attrSet('linktype', linkTypeText);
    }
    if (headerText !== undefined && headerText.length > 0) {
      token.attrSet('header', headerText);
    }

    // body //
    token = state.push('wikilink_body', '', 0);
    token.attrSet('filename', filenameText);
    token.attrSet('matchText', matchText);
    if (headerText !== undefined && headerText.length > 0) {
      token.attrSet('header', headerText);
    }
    if (labelText) { token.attrSet('label', labelText); }

    // close //
    token = state.push('wikilink_close', kernel.TERM.SOURCE.WIKI.LINK, 0);
    // the invalid-header second anchor renders in wikilink_close — it needs the ref
    token.attrSet('filename', filenameText);
    if (headerText !== undefined && headerText.length > 0) {
      token.attrSet('header', headerText);
    }

    // metadata
    if (opts.addLink) {
      token = state.push('metadata_wikilink', kernel.TERM.SOURCE.WIKI.LINK, 0);
      token.attrSet('linktype', linkTypeText);
      token.attrSet('filename', filenameText);
      if (headerText !== undefined && headerText.length > 0) {
        token.attrSet('header', headerText);
      }
    }

    // continue; increment position
    state.pos += matchText.length;

    return true;
  }

  // render

  function metadata_wikilink(
    tokens: Token[],
    index: number,
    mdOpts: MarkdownIt.Options,
    env?: any,
  ): string {
    const token: Token | null = tokens[index];
    if (token === null) { return 'token error'; }
    // don't let 'linktype' be 'null' -- untyped wikilinks have empty strings for 'linktype'
    const linktype: string | null = token.attrGet('linktype') ? token.attrGet('linktype') : '';
    const filename: string | null = token.attrGet('filename');
    const header: string | null = token.attrGet('header');
    if ((linktype !== null) && (filename !== null) && opts.addLink) {
      opts.addLink(env, linktype, filename, header ?? undefined);
    }
    return '';
  }

  // render

  // typed
  //
  // <a class="wiki link type linktype doctype"
  //    href="/tests/fixtures/fname-a"
  //    data-href="/tests/fixtures/fname-a">title a</a>
  //
  // untyped
  //
  // <a class="wiki link doctype"
  //    href="/tests/fixtures/fname-a"
  //    data-href="/tests/fixtures/fname-a">title a</a>

  function wikilink_open(
    tokens: Token[],
    index: number,
    mdOpts: MarkdownIt.Options,
    env?: any,
  ): string {
    // load
    const token: Token | null = tokens[index];
    const invalidOpen: string =
      `<a class="${opts.cssNames.wiki} ${opts.cssNames.link} ${opts.cssNames.invalid}">`;
    if (token === null) { return invalidOpen; }
    const filename: string | null = token.attrGet('filename');
    const linktype: string | null = token.attrGet('linktype');
    const header: string | null = token.attrGet('header');
    if (filename === null) { return invalidOpen; }
    let htmlHref: string | undefined = opts.resolveHtmlHref(env, filename);
    const doctype: string | undefined = opts.resolveDocType
                                      ? opts.resolveDocType(env, filename)
                                      : '';
    // render
    // invalid
    if (htmlHref === undefined) {
      return invalidOpen;
    // valid
    } else {
      // the file anchor stays fragment-less when the header is invalid;
      // wikilink_close adds the file#fragment anchor
      if (header !== null && header.length > 0 && !invalidHeader(env, filename, header)) {
        htmlHref = htmlHref + '#' + twine.slugify(header);
      }
      // build css string
      const cssClassArray: string[] = [];
      // wikilink
      cssClassArray.push(opts.cssNames.wiki);
      cssClassArray.push(opts.cssNames.link);
      // linktype
      if (linktype !== null && linktype !== undefined && linktype.length !== 0) {
        cssClassArray.push(opts.cssNames.type);
        const linkTypeSlug: string = twine.slugify(linktype);
        cssClassArray.push(opts.cssNames.reftype + linkTypeSlug);
      }
      // doctype
      if (doctype) {
        const docTypeSlug: string = twine.slugify(doctype);
        cssClassArray.push(opts.cssNames.doctype + docTypeSlug);
      }
      const css: string = cssClassArray.join(' ');
      // note-derived href lands in an attribute -- escape at the render boundary
      const href: string = twine.escapeHTML(opts.baseUrl + htmlHref);
      return `<a class="${css}" href="${href}" data-href="${href}">`;
    }
  }

  // valid file, invalid header: a fragment-less file anchor,
  // then an invalid header anchor carrying the file#fragment href
  function invalidHeader(env: any, filename: string | null, header: string | null): boolean {
    return (filename !== null) && (header !== null) && (header.length > 0)
        && (opts.resolveMkdnHeader !== undefined)
        && (opts.resolveMkdnHeader(env, filename, header) === false);
  }

  function wikilink_body(
    tokens: Token[],
    index: number,
    mdOpts: MarkdownIt.Options,
    env?: any,
  ): string {
    // load
    const token: Token | null = tokens[index];
    if (token === null) { return 'token error'; }
    const filename : string | null = token.attrGet('filename');
    const labelText: string | null = token.attrGet('label');
    const matchText: string | null = token.attrGet('matchText');
    if (filename === null) { return 'filename error'; }
    const htmlHref: string | undefined = opts.resolveHtmlHref(env, filename);
    const htmlText: string | undefined = opts.resolveHtmlText(env, filename);
    // render
    // invalid
    if (!htmlHref && matchText) {
      token.content = matchText;
    // valid
    } else {            // html text, order of precedence
      for (const content of [labelText, htmlText, filename]) {
        if ((typeof content === 'string') && content.length > 0) {
          token.content = content;
          break;
        }
      }
    }
    // anchor text is note-derived (filename, label, or title) -- escape at the render boundary
    return twine.escapeHTML(token.content);
  }

  function wikilink_close(
    tokens: Token[],
    index: number,
    mdOpts: MarkdownIt.Options,
    env?: any,
  ): string {
    const token: Token | null = tokens[index];
    const filename: string | null = token ? token.attrGet('filename') : null;
    const header: string | null = token ? token.attrGet('header') : null;
    if (!invalidHeader(env, filename, header)) { return '</a>'; }
    const htmlHref: string | undefined = opts.resolveHtmlHref(env, filename as string);
    if (!htmlHref) { return '</a>'; }
    const cssNames: any = opts.cssNames || {};
    const fullHref: string = twine.escapeHTML(
      opts.baseUrl + htmlHref + '#' + twine.slugify(header as string),
    );
    return '</a>'
         + `<a class="${cssNames.wiki || 'wiki'} ${cssNames.header || 'header'} ${cssNames.invalid || 'invalid'}"`
         +   ` href="${fullHref}"`
         +   ` data-href="${fullHref}">`
         +     `#${twine.escapeHTML(header as string)}`
         + '</a>';
  }
};
