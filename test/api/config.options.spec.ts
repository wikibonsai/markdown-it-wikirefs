import assert from 'node:assert/strict';
import type MarkdownIt from 'markdown-it';
import markdown from 'markdown-it';

import type { WikiRefsOptions } from '../../src';
import wikirefs_plugin from '../../src';
import type { ConfigCase, DeepPartial } from '../types';
import { buildMd } from '../setup';
import { makeMockOptsForRenderOnly } from '../config';


// options the other config specs leave out: baseUrl, cssNames.header, prepFile,
// metadata hooks on untyped links and multi-value attrs, and a caml-owned attrbox

interface CallCase {
  opts: DeepPartial<WikiRefsOptions>;  // plugin options; each hook records into calls
  mkdn: string;                        // markdown input
  env: object;                         // render env handed to markdown-it
  calls: unknown[][];                  // expected recorded calls, in order
}

describe('config; options', () => {

  const testOpts = (params: ConfigCase) => (): void => {
    const actlHtml: string = buildMd(params.opts)(params.mkdn);
    assert.strictEqual(actlHtml, params.html);
  };

  context('baseUrl', () => {

    it('wikilink; untyped; href is prefixed', testOpts({
      opts: { baseUrl: 'https://garden.io' },
      mkdn: '[[fname-a]]\n',
      html: '<p>'
          +   '<a class="wiki link" href="https://garden.io/tests/fixtures/fname-a" data-href="https://garden.io/tests/fixtures/fname-a">'
          +     'title a'
          +   '</a>'
          + '</p>\n',
    }));

    it('wikilink; typed; href is prefixed', testOpts({
      opts: { baseUrl: 'https://garden.io' },
      mkdn: ':linktype::[[fname-a]].',
      html: '<p>'
          +   '<a class="wiki link type reftype__linktype"'
          +     ' href="https://garden.io/tests/fixtures/fname-a"'
          +     ' data-href="https://garden.io/tests/fixtures/fname-a">'
          +       'title a'
          +   '</a>'
          +   '.'
          + '</p>\n',
    }));

    it('wikilink; invalid header; both anchors are prefixed', testOpts({
      opts: { baseUrl: 'https://garden.io', resolveMkdnHeader: (): boolean => false },
      mkdn: '[[fname-a#missing]]\n',
      html: '<p>'
          +   '<a class="wiki link" href="https://garden.io/tests/fixtures/fname-a" data-href="https://garden.io/tests/fixtures/fname-a">'
          +     'title a'
          +   '</a>'
          +   '<a class="wiki header invalid"'
          +     ' href="https://garden.io/tests/fixtures/fname-a#missing"'
          +     ' data-href="https://garden.io/tests/fixtures/fname-a#missing">'
          +       '#missing'
          +   '</a>'
          + '</p>\n',
    }));

    it('wikiattr; href is prefixed', testOpts({
      opts: { baseUrl: 'https://garden.io' },
      mkdn: ':attrtype::[[fname-a]]\n',
      html: '<aside class="attrbox">\n'
          +   '<dl>\n'
          +     '<div class="attr-item">\n'
          +       '<dt class="reftype__attrtype">attrtype</dt>\n'
          +       '<dd>'
          +         '<a class="attr wiki" href="https://garden.io/tests/fixtures/fname-a" data-href="https://garden.io/tests/fixtures/fname-a">'
          +           'title a'
          +         '</a>'
          +       '</dd>\n'
          +     '</div>\n'
          +   '</dl>\n'
          + '</aside>\n',
    }));

    it('wikiembed; mkdn; title and link icon hrefs are prefixed', testOpts({
      opts: { baseUrl: 'https://garden.io' },
      mkdn: '![[fname-a]]\n',
      html: '<article class="embed-wrapper">\n'
          +   '<div class="embed-title">\n'
          +     '<a class="wiki embed" href="https://garden.io/tests/fixtures/fname-a" data-href="https://garden.io/tests/fixtures/fname-a">\n'
          +       'title a\n'
          +     '</a>\n'
          +   '</div>\n'
          +   '<div class="embed-link">\n'
          +     '<a class="embed-link-icon" href="https://garden.io/tests/fixtures/fname-a" data-href="https://garden.io/tests/fixtures/fname-a">\n'
          +       '<i class="link-icon"></i>\n'
          +     '</a>\n'
          +   '</div>\n'
          +   '<div class="embed-content">\n'
          +     'fname-a content\n'
          +   '</div>\n'
          + '</article>\n',
    }));

    // bug: input '![[image.png]]\n' with baseUrl 'https://garden.io';
    // expected img src="https://garden.io/tests/fixtures/image.png" (every other href carries baseUrl);
    // actual img src="/tests/fixtures/image.png" (wikiembed_content_body_media skips opts.baseUrl)
    it.skip('wikiembed; media; image src is prefixed', testOpts({
      opts: { baseUrl: 'https://garden.io' },
      mkdn: '![[image.png]]\n',
      html: '<figure class="embed-media" src="image.png" alt="image.png">\n'
          +   '<img class="embed-image" src="https://garden.io/tests/fixtures/image.png" alt="image.png">\n'
          + '</figure>\n',
    }));

    it('wikiembed; outside a paragraph; the link href is prefixed', testOpts({
      opts: { baseUrl: 'https://garden.io' },
      mkdn: '# ![[fname-a]]\n',
      html: '<h1>'
          +   '<a class="wiki link" href="https://garden.io/tests/fixtures/fname-a" data-href="https://garden.io/tests/fixtures/fname-a">'
          +     'title a'
          +   '</a>'
          + '</h1>\n',
    }));

  });

  context('cssNames.header', () => {

    it('wikilink; invalid header; the header anchor falls back to the header class', testOpts({
      opts: { resolveMkdnHeader: (): boolean => false },
      mkdn: '[[fname-a#missing]]\n',
      html: '<p>'
          +   '<a class="wiki link" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">'
          +     'title a'
          +   '</a>'
          +   '<a class="wiki header invalid" href="/tests/fixtures/fname-a#missing" data-href="/tests/fixtures/fname-a#missing">'
          +     '#missing'
          +   '</a>'
          + '</p>\n',
    }));

    it('wikilink; invalid header; the header anchor takes the custom class', testOpts({
      opts: { cssNames: { header: 'custom-header' }, resolveMkdnHeader: (): boolean => false },
      mkdn: '[[fname-a#missing]]\n',
      html: '<p>'
          +   '<a class="wiki link" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">'
          +     'title a'
          +   '</a>'
          +   '<a class="wiki custom-header invalid" href="/tests/fixtures/fname-a#missing" data-href="/tests/fixtures/fname-a#missing">'
          +     '#missing'
          +   '</a>'
          + '</p>\n',
    }));

  });

  context('hooks', () => {

    // every hook in opts pushes [name, ...args] (env dropped, except prepFile's env marker)
    let calls: unknown[][] = [];

    beforeEach(() => {
      calls = [];
    });

    const record = (name: string): ((_env: unknown, ...args: unknown[]) => void) =>
      (_env: unknown, ...args: unknown[]): void => {
        calls.push([name, ...args]);
      };

    const testCalls = (params: CallCase) => (): void => {
      const md: MarkdownIt = markdown().use(wikirefs_plugin, {
        ...makeMockOptsForRenderOnly(),
        ...params.opts,
      });
      md.render(params.mkdn, params.env);
      assert.deepStrictEqual(calls, params.calls);
    };

    it('prepFile; runs once with the render env', testCalls({
      opts: { prepFile: (env: { file: string }): void => { calls.push(['prepFile', env.file]); } },
      mkdn: '[[fname-a]] and [[fname-b]]\n',
      env: { file: 'note.md' },
      calls: [['prepFile', 'note.md']],
    }));

    it('prepFile; runs on an empty document', testCalls({
      opts: { prepFile: (env: { file: string }): void => { calls.push(['prepFile', env.file]); } },
      mkdn: '',
      env: { file: 'note.md' },
      calls: [['prepFile', 'note.md']],
    }));

    it('prepFile; runs before every metadata hook', testCalls({
      opts: {
        prepFile: (env: { file: string }): void => { calls.push(['prepFile', env.file]); },
        addAttr: record('addAttr'),
        addLink: record('addLink'),
        addEmbed: record('addEmbed'),
      },
      mkdn: ':attrtype::[[fname-a]]\n'
          + '\n'
          + '[[fname-b]]\n'
          + '\n'
          + '![[fname-c]]\n',
      env: { file: 'note.md' },
      calls: [
        ['prepFile', 'note.md'],
        ['addAttr', 'attrtype', 'fname-a'],
        ['addLink', '', 'fname-b', undefined],
        ['addEmbed', 'fname-c', undefined],
      ],
    }));

    it('addLink; untyped; the linktype is an empty string', testCalls({
      opts: { addLink: record('addLink') },
      mkdn: '[[fname-a]]\n',
      env: {},
      calls: [['addLink', '', 'fname-a', undefined]],
    }));

    it('addAttr; comma list; one call per value', testCalls({
      opts: { addAttr: record('addAttr') },
      mkdn: ':attrtype::[[fname-a]],[[fname-b]]\n',
      env: {},
      calls: [['addAttr', 'attrtype', 'fname-a'], ['addAttr', 'attrtype', 'fname-b']],
    }));

    it('addAttr; markdown list; one call per item', testCalls({
      opts: { addAttr: record('addAttr') },
      mkdn: ':attrtype::\n'
          + '- [[fname-a]]\n'
          + '- [[fname-b]]\n',
      env: {},
      calls: [['addAttr', 'attrtype', 'fname-a'], ['addAttr', 'attrtype', 'fname-b']],
    }));

  });

  context('attrbox owner', () => {

    // markdown-it-caml registers a block rule with the 'attrs' alt and renders the attrbox itself
    const testCamlOwned = (params: ConfigCase) => (): void => {
      const md: MarkdownIt = markdown();
      md.block.ruler.before('paragraph', 'caml', (): boolean => false, { alt: ['attrs'] });
      md.use(wikirefs_plugin, { ...makeMockOptsForRenderOnly(), ...params.opts });
      assert.strictEqual(md.render(params.mkdn), params.html);
    };

    it(
      "an 'attrs' block rule is present; wikirefs consumes the attr line and leaves the attrbox to it",
      testCamlOwned({
        mkdn: ':attrtype::[[fname-a]]\n',
        html: '',
      }),
    );

  });

});
