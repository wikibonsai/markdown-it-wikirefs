import assert from 'node:assert/strict';

import { defu } from 'defu';
import type MarkdownIt from 'markdown-it';

import type { WikiRefsOptions } from '../src/util/types';

import markdown from 'markdown-it';
import wikirefs_plugin from '../src';

import type { TestCase } from './types';
import { makeMockOptsForRenderOnly } from './config';


/* eslint-disable-next-line @typescript-eslint/no-unused-vars */ // env is used by markdown-it internally
let env: any;
let mockOpts: Partial<WikiRefsOptions>;

function run(contextMsg: string, tests: TestCase[]): void {
  context(contextMsg, () => {
    let i: number = 0;
    for(const test of tests) {
      const desc: string = `[${('00' + (++i)).slice(-3)}] ` + (test.descr || '');
      it(desc, () => {
        const mkdn: string = test.mkdn;
        const expdHtml: string = test.html;
        const testOpts: Partial<WikiRefsOptions> = defu(test.opts, mockOpts);
        const md: MarkdownIt = markdown().use(wikirefs_plugin, testOpts);
        const actlHtml: string = md.render(mkdn);
        assert.strictEqual(actlHtml, expdHtml);
      });
    }
  });
}

describe('configs', () => {

  describe('wiki construct toggling', () => {

    beforeEach(() => {
      env = { absPath: '/tests/fixtures/file-with-wikilink.md' };
      mockOpts = makeMockOptsForRenderOnly();
    });

    const wikiattrOpts = {
      attrs: { enable: true },
      links: { enable: false },
      embeds: { enable: false },
    };
    const wikilinkOpts = {
      attrs: { enable: false },
      links: { enable: true },
      embeds: { enable: false },
    };
    const wikiembedOpts = {
      attrs: { enable: false },
      links: { enable: false },
      embeds: { enable: true },
    };

    run('wikiattrs', [
      {
        descr: 'wikiattr; prefixed',
        opts: defu(wikiattrOpts, mockOpts),
        mkdn: ':attrtype::[[fname-a]]\n',
        html: '<aside class="attrbox">\n'
            + '<dl>\n'
            + '<div class="attr-item">\n'
            + '<dt>attrtype</dt>\n'
            + '<dd><a class="attr wiki reftype__attrtype" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a></dd>\n'
            + '</div>\n'
            + '</dl>\n'
            + '</aside>\n',
      },
      {
        descr: 'wikilink; typed',
        opts: defu(wikiattrOpts, mockOpts),
        mkdn: ':linktype::[[fname-a]].',
        html: '<p>:linktype::[[fname-a]].</p>\n',
      },
      {
        descr: 'wikilink; untyped',
        opts: defu(wikiattrOpts, mockOpts),
        mkdn: '[[fname-a]].',
        html: '<p>[[fname-a]].</p>\n',
      },
      {
        descr: 'wikiembed; mkdn',
        opts: defu(wikiattrOpts, mockOpts),
        mkdn: '![[fname-a]].',
        html: '<p>![[fname-a]].</p>\n',
      },
    ] as TestCase[]);

    run('wikilinks', [
      {
        descr: 'wikiattr; prefixed',
        opts: defu(wikilinkOpts, mockOpts),
        mkdn: ':attrtype::[[fname-a]]\n',
        html: '<p><a class="wiki link type reftype__attrtype" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a></p>\n',
      },
      {
        descr: 'wikilink; typed',
        opts: defu(wikilinkOpts, mockOpts),
        mkdn: ':linktype::[[fname-a]].',
        html: '<p><a class="wiki link type reftype__linktype" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a>.</p>\n',
      },
      {
        descr: 'wikilink; untyped',
        opts: defu(wikilinkOpts, mockOpts),
        mkdn: '[[fname-a]].',
        html: '<p><a class="wiki link" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a>.</p>\n',
      },
      {
        descr: 'wikiembed; mkdn',
        opts: defu(wikilinkOpts, mockOpts),
        mkdn: '![[fname-a]].',
        html: '<p>!<a class="wiki link" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a>.</p>\n',
      },
    ] as TestCase[]);

    run('wikiembeds', [
      {
        descr: 'wikiattr; prefixed',
        opts: defu(wikiembedOpts, mockOpts),
        mkdn: ':attrtype::[[fname-a]]\n',
        html: '<p>:attrtype::[[fname-a]]</p>\n',
      },
      {
        descr: 'wikilink; typed',
        opts: defu(wikiembedOpts, mockOpts),
        mkdn: ':linktype::[[fname-a]].',
        html: '<p>:linktype::[[fname-a]].</p>\n',
      },
      {
        descr: 'wikilink; untyped',
        opts: defu(wikiembedOpts, mockOpts),
        mkdn: '[[fname-a]].',
        html: '<p>[[fname-a]].</p>\n',
      },
      {
        descr: 'wikiembed; mkdn',
        opts: defu(wikiembedOpts, mockOpts),
        // a mid-text embed is hoisted to a block article; the trailing '.' becomes a sibling <p>
        mkdn: '![[fname-a]].',
        html: '<article class="embed-wrapper">\n'
            + '<div class="embed-title">\n'
            + '<a class="wiki embed" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">\n'
            + 'title a\n'
            + '</a>\n'
            + '</div>\n'
            + '<div class="embed-link">\n'
            + '<a class="embed-link-icon" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">\n'
            + '<i class="link-icon"></i>\n'
            + '</a>\n'
            + '</div>\n'
            + '<div class="embed-content">\n'
            + 'fname-a content\n'
            + '</div>\n'
            + '</article>\n'
            + '<p>.</p>\n',
      },
    ] as TestCase[]);

  });

  describe('doctypes', () => {

    beforeEach(() => {
      env = { absPath: '/tests/fixtures/file-with-wikilink.md' };
      mockOpts = { resolveDocType: () => 'doctype' };
    });

    run('\'render feature\'; disable attrbox rendering', [
      {
        descr: 'wikiattr; unprefixed',
        opts: { attrs: { render: false } },
        mkdn: 'attrtype::[[fname-a]]\n',
        html: '',
      },
      {
        descr: 'wikiattr; prefixed',
        opts: { attrs: { render: false } },
        mkdn: ':attrtype::[[fname-a]]\n',
        html: '',
      },
    ] as TestCase[]);

    run('\'doctype feature\'; \'resolveDocType\' populates doctype css class', [
      {
        descr: 'wikiattr; unprefixed',
        opts: mockOpts,
        mkdn: 'attrtype::[[fname-a]]\n',
        html: '<aside class="attrbox">\n'
            + '<dl>\n'
            + '<div class="attr-item">\n'
            + '<dt>attrtype</dt>\n'
            + '<dd><a class="attr wiki reftype__attrtype doctype__doctype" href="/fname-a" data-href="/fname-a">fname a</a></dd>\n'
            + '</div>\n'
            + '</dl>\n'
            + '</aside>\n',
      },
      {
        descr: 'wikiattr; prefixed',
        opts: mockOpts,
        mkdn: ':attrtype::[[fname-a]]\n',
        html: '<aside class="attrbox">\n'
            + '<dl>\n'
            + '<div class="attr-item">\n'
            + '<dt>attrtype</dt>\n'
            + '<dd><a class="attr wiki reftype__attrtype doctype__doctype" href="/fname-a" data-href="/fname-a">fname a</a></dd>\n'
            + '</div>\n'
            + '</dl>\n'
            + '</aside>\n',
      },
      {
        descr: 'wikilink; typed',
        opts: mockOpts,
        mkdn: ':linktype::[[fname-a]].',
        html: '<p><a class="wiki link type reftype__linktype doctype__doctype" href="/fname-a" data-href="/fname-a">fname a</a>.</p>\n',
      },
      {
        descr: 'wikilink; untyped',
        opts: mockOpts,
        mkdn: '[[fname-a]].',
        html: '<p><a class="wiki link doctype__doctype" href="/fname-a" data-href="/fname-a">fname a</a>.</p>\n',
      },
      {
        descr: 'wikiembed; mkdn',
        opts: mockOpts,
        // a mid-text embed is hoisted to a block article; the trailing '.' becomes a sibling <p>
        mkdn: '![[fname-a]].',
        html: '<article class="embed-wrapper">\n'
            + '<div class="embed-title">\n'
            + '<a class="wiki embed doctype__doctype" href="/fname-a" data-href="/fname-a">\n'
            + 'fname a\n'
            + '</a>\n'
            + '</div>\n'
            + '<div class="embed-link">\n'
            + '<a class="embed-link-icon" href="/fname-a" data-href="/fname-a">\n'
            + '<i class="link-icon"></i>\n'
            + '</a>\n'
            + '</div>\n'
            + '<div class="embed-content">\n'
            + 'fname-a content\n'
            + '</div>\n'
            + '</article>\n'
            + '<p>.</p>\n',
      },
      {
        descr: 'wikiembed; no doctype for media; audio',
        opts: mockOpts,
        // a mid-text media embed is hoisted to block; the trailing '.' becomes a sibling <p>
        mkdn: '![[audio.mp3]].',
        html: '<figure class="embed-media" src="audio.mp3" alt="audio.mp3">\n'
            + '<audio class="embed-audio" controls type="audio/mp3" src="/audio.mp3"></audio>\n'
            + '</figure>\n'
            + '<p>.</p>\n',
      },
      {
        descr: 'wikiembed; no doctype for media; img',
        opts: mockOpts,
        // a mid-text media embed is hoisted to block; the trailing '.' becomes a sibling <p>
        mkdn: '![[img.png]].',
        html: '<figure class="embed-media" src="img.png" alt="img.png">\n'
            + '<img class="embed-image" src="/img.png" alt="img.png">\n'
            + '</figure>\n'
            + '<p>.</p>\n',
      },
      {
        descr: 'wikiembed; no doctype for media; video',
        opts: mockOpts,
        // a mid-text media embed is hoisted to block; the trailing '.' becomes a sibling <p>
        mkdn: '![[video.mp4]].',
        html: '<figure class="embed-media" src="video.mp4" alt="video.mp4">\n'
            + '<video class="embed-video" controls type="video/mp4" src="/video.mp4"></video>\n'
            + '</figure>\n'
            + '<p>.</p>\n',
      },
    ] as TestCase[]);

  });

});
