import assert from 'node:assert/strict';


import type { ConfigCase } from '../types';
import { buildMd } from '../setup';


// one construct enabled per opts row: an input is transformed only by its own construct
/* eslint-disable @stylistic/max-len */ // aligned toggle table: one construct on per row
const wikiattrOnly  = { attrs: { enable: true },  links: { enable: false }, embeds: { enable: false } };
const wikilinkOnly  = { attrs: { enable: false }, links: { enable: true },  embeds: { enable: false } };
const wikiembedOnly = { attrs: { enable: false }, links: { enable: false }, embeds: { enable: true }  };
/* eslint-enable @stylistic/max-len */

describe('config; construct toggling', () => {

  const testToggle = (params: ConfigCase) => (): void => {
    const actlHtml: string = buildMd(params.opts)(params.mkdn);
    assert.strictEqual(actlHtml, params.html);
  };

  // attrs only: link and embed syntax survives as paragraph text
  context('wikiattrs only', () => {

    it('wikiattr; prefixed', testToggle({
      opts: wikiattrOnly,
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

    it('wikilink; typed', testToggle({
      opts: wikiattrOnly,
      mkdn: ':linktype::[[fname-a]].',
      html: '<p>:linktype::[[fname-a]].</p>\n',
    }));

    it('wikilink; untyped', testToggle({
      opts: wikiattrOnly,
      mkdn: '[[fname-a]].',
      html: '<p>[[fname-a]].</p>\n',
    }));

    it('wikiembed; mkdn', testToggle({
      opts: wikiattrOnly,
      mkdn: '![[fname-a]].',
      html: '<p>![[fname-a]].</p>\n',
    }));

  });

  // links only: the attr line reads as a typed link; an embed's leading `!` stays literal text
  context('wikilinks only', () => {

    it('wikiattr; prefixed', testToggle({
      opts: wikilinkOnly,
      mkdn: ':attrtype::[[fname-a]]\n',
      html:
        '<p><a class="wiki link type reftype__attrtype" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a></p>\n',
    }));

    it('wikilink; typed', testToggle({
      opts: wikilinkOnly,
      mkdn: ':linktype::[[fname-a]].',
      html:
        '<p><a class="wiki link type reftype__linktype" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a>.</p>\n',
    }));

    it('wikilink; untyped', testToggle({
      opts: wikilinkOnly,
      mkdn: '[[fname-a]].',
      html:
        '<p><a class="wiki link" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a>.</p>\n',
    }));

    it('wikiembed; mkdn', testToggle({
      opts: wikilinkOnly,
      mkdn: '![[fname-a]].',
      html:
        '<p>!<a class="wiki link" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a>.</p>\n',
    }));

  });

  // embeds only: attr and link syntax stays as text; a trailing '.' lands in a sibling <p>
  context('wikiembeds only', () => {

    it('wikiattr; prefixed', testToggle({
      opts: wikiembedOnly,
      mkdn: ':attrtype::[[fname-a]]\n',
      html: '<p>:attrtype::[[fname-a]]</p>\n',
    }));

    it('wikilink; typed', testToggle({
      opts: wikiembedOnly,
      mkdn: ':linktype::[[fname-a]].',
      html: '<p>:linktype::[[fname-a]].</p>\n',
    }));

    it('wikilink; untyped', testToggle({
      opts: wikiembedOnly,
      mkdn: '[[fname-a]].',
      html: '<p>[[fname-a]].</p>\n',
    }));

    it('wikiembed; mkdn', testToggle({
      opts: wikiembedOnly,
      mkdn: '![[fname-a]].',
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
          +     'fname-a content\n'
          +   '</div>\n'
          + '</article>\n'
          + '<p>.</p>\n',
    }));

  });

});
