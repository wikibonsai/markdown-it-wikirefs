import assert from 'node:assert/strict';

import type { ConfigCase } from '../types';
import { buildMd } from '../setup';


describe('config; resolvers', () => {

  // each case layers its opts over the render-only mock base and asserts the full html
  const testResolver = (params: ConfigCase) => (): void => {
    const actlHtml: string = buildMd(params.opts)(params.mkdn);
    assert.strictEqual(actlHtml, params.html);
  };

  context('resolver functions', () => {

    it('resolveHtmlHref; valid', testResolver({
      opts: {
        resolveHtmlHref: (_e: any, f: string): string | undefined =>
            f.startsWith('zombie')
          ? undefined
          : '/' + f,
      },
      mkdn: '[[real-note]]\n',
      html: '<p><a class="wiki link" href="/real-note" data-href="/real-note">real-note</a></p>\n',
    }));

    it('resolveHtmlHref; zombie', testResolver({
      opts: {
        resolveHtmlHref: (_e: any, f: string): string | undefined =>
            f.startsWith('zombie')
          ? undefined
          : '/' + f,
      },
      mkdn: '[[zombie-x]]\n',
      html: '<p><a class="wiki link invalid">[[zombie-x]]</a></p>\n',
    }));

    it('resolveHtmlText', testResolver({
      opts: {
        resolveHtmlText: (_e: any, f: string): string =>
            f.startsWith('zombie')
          ? f
          : 'Title ' + f,
      },
      mkdn: '[[fname-a]]\n',
      html:
        '<p><a class="wiki link" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">Title fname-a</a></p>\n',
    }));

    it('resolveDocType', testResolver({
      opts: {
        resolveDocType: (_e: any, f: string): string | undefined =>
            f.startsWith('zombie')
          ? undefined
          : 'note',
      },
      mkdn: ':attrtype::[[fname-a]]\n',
      html: '<aside class="attrbox">\n'
          +   '<dl>\n'
          +     '<div class="attr-item">\n'
          +       '<dt class="reftype__attrtype">attrtype</dt>\n'
          +       '<dd><a class="attr wiki doctype__note" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a></dd>\n'
          +     '</div>\n'
          +   '</dl>\n'
          + '</aside>\n',
    }));

    it('resolveDocType; none', testResolver({
      opts: {},
      mkdn: ':attrtype::[[fname-a]]\n',
      html: '<aside class="attrbox">\n'
          +   '<dl>\n'
          +     '<div class="attr-item">\n'
          +       '<dt class="reftype__attrtype">attrtype</dt>\n'
          +       '<dd><a class="attr wiki" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a></dd>\n'
          +     '</div>\n'
          +   '</dl>\n'
          + '</aside>\n',
    }));

    it('resolveEmbedContent', testResolver({
      opts: {
        resolveEmbedContent: (_e: any, f: string): string | undefined => 'Embed content for ' + f,
      },
      mkdn: '![[fname-a]]\n',
      html: '<article class="embed-wrapper">\n'
          +   '<div class="embed-title">\n'
          +     '<a class="wiki embed" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">\n'
          +       'title a\n'
          +     '</a>\n'
          +   '</div>\n'
          +   '<div class="embed-link">\n'
          +     '<a class="embed-link-icon" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">\n'
          +       '<i class="link-icon"></i>\n'
          +     '</a>\n'
          +   '</div>\n'
          +   '<div class="embed-content">\n'
          +     'Embed content for fname-a\n'
          +   '</div>\n'
          + '</article>\n',
    }));

  });

});
