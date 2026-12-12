import assert from 'node:assert/strict';
import markdown from 'markdown-it';

import type { WikiRefsOptions } from '../../src';
import wikirefs_plugin from '../../src';
import type { DeepPartial } from '../types';


// edge tier: where a wikiref lands, and what the plugin leaves alone

interface EdgeCase {
  opts?: DeepPartial<WikiRefsOptions>;  // plugin options, omitted for the defaults
  mkdn: string;                         // markdown input
  html: string;                         // html output
}

describe('contract; edge', () => {

  const testEdge = (params: EdgeCase) => (): void => {
    const actlHtml: string = markdown().use(wikirefs_plugin, params.opts as WikiRefsOptions)
                                       .render(params.mkdn);
    assert.strictEqual(actlHtml, params.html);
  };

  context('document', () => {

    it('empty document; renders nothing', testEdge({
      mkdn: '',
      html: '',
    }));

    it('every construct disabled; the wiki syntax stays as text', testEdge({
      opts: { attrs: { enable: false }, links: { enable: false }, embeds: { enable: false } },
      mkdn: ':attrtype::[[fname-a]] [[fname-b]] ![[fname-c]]\n',
      html: '<p>:attrtype::[[fname-a]] [[fname-b]] ![[fname-c]]</p>\n',
    }));

  });

  context('code', () => {

    it('inline code; the wikilink stays as code', testEdge({
      mkdn: '`[[fname-a]]`\n',
      html: '<p><code>[[fname-a]]</code></p>\n',
    }));

    it('fenced code; the wikilink stays as code', testEdge({
      mkdn: '```\n'
          + '[[fname-a]]\n'
          + '```\n',
      html: '<pre><code>[[fname-a]]\n'
          + '</code></pre>\n',
    }));

    it('indented code; the wikilink stays as code', testEdge({
      mkdn: '    [[fname-a]]\n',
      html: '<pre><code>[[fname-a]]\n'
          + '</code></pre>\n',
    }));

  });

  context('wikiattr outside the top level', () => {

    it('list item; the attr line renders as a typed wikilink', testEdge({
      mkdn: '- :attrtype::[[fname-a]]\n',
      html: '<ul>\n'
          +   '<li><a class="wiki link type reftype__attrtype" href="/fname-a" data-href="/fname-a">fname a</a></li>\n'
          + '</ul>\n',
    }));

    it('blockquote; the attr line renders as a typed wikilink', testEdge({
      mkdn: '> :attrtype::[[fname-a]]\n',
      html: '<blockquote>\n'
          +   '<p><a class="wiki link type reftype__attrtype" href="/fname-a" data-href="/fname-a">fname a</a></p>\n'
          + '</blockquote>\n',
    }));

  });

  context('wikiembed outside a paragraph', () => {

    it('heading; the embed renders as a wikilink', testEdge({
      mkdn: '# ![[fname-a]]\n',
      html: '<h1><a class="wiki link" href="/fname-a" data-href="/fname-a">fname a</a></h1>\n',
    }));

    it('heading; header; the wikilink href takes the slugified header', testEdge({
      mkdn: '# ![[fname-a#Some Header]]\n',
      html:
        '<h1><a class="wiki link" href="/fname-a#some-header" data-href="/fname-a#some-header">fname a</a></h1>\n',
    }));

    it('heading; doctype; the wikilink takes the doctype class', testEdge({
      opts: { resolveDocType: (): string => 'Book Note' },
      mkdn: '# ![[fname-a]]\n',
      html:
        '<h1><a class="wiki link doctype__book-note" href="/fname-a" data-href="/fname-a">fname a</a></h1>\n',
    }));

    it('heading; unresolved href; the raw embed text shows', testEdge({
      opts: { resolveHtmlHref: (): undefined => undefined },
      mkdn: '# ![[fname-a]]\n',
      html: '<h1><a class="wiki link invalid">![[fname-a]]</a></h1>\n',
    }));

    it('table cell; the embed renders as a wikilink', testEdge({
      mkdn: '| col |\n'
          + '|---|\n'
          + '| ![[fname-a]] |\n',
      html: '<table>\n'
          +   '<thead>\n'
          +     '<tr>\n'
          +       '<th>col</th>\n'
          +     '</tr>\n'
          +   '</thead>\n'
          +   '<tbody>\n'
          +     '<tr>\n'
          +       '<td><a class="wiki link" href="/fname-a" data-href="/fname-a">fname a</a></td>\n'
          +     '</tr>\n'
          +   '</tbody>\n'
          + '</table>\n',
    }));

  });

  context('html-significant text', () => {

    it('resolved href; quotes and brackets are escaped', testEdge({
      opts: { resolveHtmlHref: (): string => '/"><script>' },
      mkdn: '[[fname-a]]\n',
      html:
        '<p><a class="wiki link" href="/&quot;&gt;&lt;script&gt;" data-href="/&quot;&gt;&lt;script&gt;">fname a</a></p>\n',
    }));

    it('resolved text; markup is escaped', testEdge({
      opts: { resolveHtmlText: (): string => '<b>bold</b>' },
      mkdn: '[[fname-a]]\n',
      html:
        '<p><a class="wiki link" href="/fname-a" data-href="/fname-a">&lt;b&gt;bold&lt;/b&gt;</a></p>\n',
    }));

  });

});
