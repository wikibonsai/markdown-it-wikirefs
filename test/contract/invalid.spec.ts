import assert from 'node:assert/strict';
import markdown from 'markdown-it';

import type { WikiRefsOptions } from '../../src';
import wikirefs_plugin from '../../src';
import type { DeepPartial } from '../types';


// error tier, as data: a target the resolvers cannot place renders as an invalid ref, never a throw
// resolveHtmlHref returning undefined marks the target as unresolved

interface InvalidCase {
  opts: DeepPartial<WikiRefsOptions>;  // plugin options that leave the target unresolved
  mkdn: string;                        // markdown input
  html: string;                        // html output
}

const unresolved = (): undefined => undefined;

describe('contract; invalid refs', () => {

  const testInvalid = (params: InvalidCase) => (): void => {
    const actlHtml: string = markdown().use(wikirefs_plugin, params.opts as WikiRefsOptions)
                                       .render(params.mkdn);
    assert.strictEqual(actlHtml, params.html);
  };

  it('wikilink; unresolved href; the raw wikilink text shows', testInvalid({
    opts: { resolveHtmlHref: unresolved },
    mkdn: '[[fname-a]]\n',
    html: '<p><a class="wiki link invalid">[[fname-a]]</a></p>\n',
  }));

  it('wikilink; typed; unresolved href; the raw wikilink text shows', testInvalid({
    opts: { resolveHtmlHref: unresolved },
    mkdn: ':linktype::[[fname-a]].',
    html: '<p><a class="wiki link invalid">:linktype::[[fname-a]]</a>.</p>\n',
  }));

  it('wikilink; missing header; a second anchor marks the header invalid', testInvalid({
    opts: { resolveMkdnHeader: (): boolean => false },
    mkdn: '[[fname-a#missing]]\n',
    html: '<p>'
        +   '<a class="wiki link" href="/fname-a" data-href="/fname-a">'
        +     'fname a'
        +   '</a>'
        +   '<a class="wiki header invalid" href="/fname-a#missing" data-href="/fname-a#missing">'
        +     '#missing'
        +   '</a>'
        + '</p>\n',
  }));

  it('wikiattr; unresolved href; the raw wikilink text shows in the attrbox', testInvalid({
    opts: { resolveHtmlHref: unresolved },
    mkdn: ':attrtype::[[fname-a]]\n',
    html: '<aside class="attrbox">\n'
        +   '<dl>\n'
        +     '<div class="attr-item">\n'
        +       '<dt class="reftype__attrtype">attrtype</dt>\n'
        +       '<dd><a class="attr wiki invalid">[[fname-a]]</a></dd>\n'
        +     '</div>\n'
        +   '</dl>\n'
        + '</aside>\n',
  }));

  it('wikiembed; mkdn; unresolved href; the title and link icon are invalid', testInvalid({
    opts: { resolveHtmlHref: unresolved },
    mkdn: '![[fname-a]]\n',
    html: '<article class="embed-wrapper">\n'
        +   '<div class="embed-title">\n'
        +     '<a class="wiki embed invalid">\n'
        +       'fname a\n'
        +     '</a>\n'
        +   '</div>\n'
        +   '<div class="embed-link">\n'
        +     '<a class="embed-link-icon invalid">\n'
        +       '<i class="link-icon"></i>\n'
        +     '</a>\n'
        +   '</div>\n'
        +   '<div class="embed-content">\n'
        +     'fname-a content\n'
        +   '</div>\n'
        + '</article>\n',
  }));

  it('wikiembed; mkdn; no content; the default error content names the file', testInvalid({
    opts: { resolveEmbedContent: unresolved },
    mkdn: '![[fname-a]]\n',
    html: '<article class="embed-wrapper">\n'
        +   '<div class="embed-title">\n'
        +     '<a class="wiki embed" href="/fname-a" data-href="/fname-a">\n'
        +       'fname a\n'
        +     '</a>\n'
        +   '</div>\n'
        +   '<div class="embed-link">\n'
        +     '<a class="embed-link-icon" href="/fname-a" data-href="/fname-a">\n'
        +       '<i class="link-icon"></i>\n'
        +     '</a>\n'
        +   '</div>\n'
        +   '<div class="embed-content">\n'
        +     'Error: Content not found for \'fname-a\'\n'
        +   '</div>\n'
        + '</article>\n',
  }));

  it('wikiembed; media; unresolved href; the image renders without a src', testInvalid({
    opts: { resolveHtmlHref: unresolved },
    mkdn: '![[image.png]]\n',
    html: '<figure class="embed-media" src="image.png" alt="image.png">\n'
        +   '<img class="embed-image" alt="image.png">\n'
        + '</figure>\n',
  }));

});
