import assert from 'node:assert/strict';
import markdown from 'markdown-it';

import type { WikiRefsOptions } from '../../src';
import wikirefs_plugin from '../../src';
import type { DeepPartial } from '../types';


// success tier: what a user gets from `markdown().use(wikirefs_plugin, opts)`, whole html asserted
// with no opts, a filename's dashes become spaces in the text and it slugifies into a root href

interface RenderCase {
  opts?: DeepPartial<WikiRefsOptions>;  // plugin options, omitted for the defaults
  mkdn: string;            // markdown input
  html: string;            // html output
}

describe('contract; render', () => {

  const testRender = (params: RenderCase) => (): void => {
    const actlHtml: string = markdown().use(wikirefs_plugin, params.opts as WikiRefsOptions)
                                       .render(params.mkdn);
    assert.strictEqual(actlHtml, params.html);
  };

  context('defaults', () => {

    it('wikilink; untyped', testRender({
      mkdn: '[[fname-a]]\n',
      html: '<p><a class="wiki link" href="/fname-a" data-href="/fname-a">fname a</a></p>\n',
    }));

    it('wikilink; typed', testRender({
      mkdn: ':linktype::[[fname-a]].',
      html:
        '<p><a class="wiki link type reftype__linktype" href="/fname-a" data-href="/fname-a">fname a</a>.</p>\n',
    }));

    it('wikilink; labelled; the label is the text', testRender({
      mkdn: '[[fname-a|Label Text]]\n',
      html: '<p><a class="wiki link" href="/fname-a" data-href="/fname-a">Label Text</a></p>\n',
    }));

    it('wikilink; header; the href takes the slugified header', testRender({
      mkdn: '[[fname-a#Some Header]]\n',
      html:
        '<p><a class="wiki link" href="/fname-a#some-header" data-href="/fname-a#some-header">fname a</a></p>\n',
    }));

    it('wikilink; media filename; the href keeps the extension', testRender({
      mkdn: '[[some-file.png]]\n',
      html:
        '<p><a class="wiki link" href="/some-file.png" data-href="/some-file.png">some file.png</a></p>\n',
    }));

    it('wikiattr; single value', testRender({
      mkdn: ':attrtype::[[fname-a]]\n',
      html: '<aside class="attrbox">\n'
          +   '<dl>\n'
          +     '<div class="attr-item">\n'
          +       '<dt class="reftype__attrtype">attrtype</dt>\n'
          +       '<dd><a class="attr wiki" href="/fname-a" data-href="/fname-a">fname a</a></dd>\n'
          +     '</div>\n'
          +   '</dl>\n'
          + '</aside>\n',
    }));

    it('wikiattr; markdown list of values', testRender({
      mkdn: ':attrtype::\n'
          + '- [[fname-a]]\n'
          + '- [[fname-b]]\n',
      html: '<aside class="attrbox">\n'
          +   '<dl>\n'
          +     '<div class="attr-item">\n'
          +       '<dt class="reftype__attrtype">attrtype</dt>\n'
          +       '<dd><a class="attr wiki" href="/fname-a" data-href="/fname-a">fname a</a></dd>\n'
          +       '<dd><a class="attr wiki" href="/fname-b" data-href="/fname-b">fname b</a></dd>\n'
          +     '</div>\n'
          +   '</dl>\n'
          + '</aside>\n',
    }));

    it('wikiattr; two attrtypes share one attrbox', testRender({
      mkdn: ':one::[[fname-a]]\n'
          + ':two::[[fname-b]]\n',
      html: '<aside class="attrbox">\n'
          +   '<dl>\n'
          +     '<div class="attr-item">\n'
          +       '<dt class="reftype__one">one</dt>\n'
          +       '<dd><a class="attr wiki" href="/fname-a" data-href="/fname-a">fname a</a></dd>\n'
          +     '</div>\n'
          +     '<div class="attr-item">\n'
          +       '<dt class="reftype__two">two</dt>\n'
          +       '<dd><a class="attr wiki" href="/fname-b" data-href="/fname-b">fname b</a></dd>\n'
          +     '</div>\n'
          +   '</dl>\n'
          + '</aside>\n',
    }));

    it('wikiembed; mkdn', testRender({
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
          +     'fname-a content\n'
          +   '</div>\n'
          + '</article>\n',
    }));

    it('wikiembed; mkdn; header; the content resolver gets the header text', testRender({
      mkdn: '![[fname-a#Some Header]]\n',
      html: '<article class="embed-wrapper">\n'
          +   '<div class="embed-title">\n'
          +     '<a class="wiki embed" href="/fname-a#some-header" data-href="/fname-a#some-header">\n'
          +       'fname a\n'
          +     '</a>\n'
          +   '</div>\n'
          +   '<div class="embed-link">\n'
          +     '<a class="embed-link-icon" href="/fname-a#some-header" data-href="/fname-a#some-header">\n'
          +       '<i class="link-icon"></i>\n'
          +     '</a>\n'
          +   '</div>\n'
          +   '<div class="embed-content">\n'
          +     'fname-a content at Some Header\n'
          +   '</div>\n'
          + '</article>\n',
    }));

    it('wikiembed; mid-text; the paragraph splits around the embed', testRender({
      mkdn: 'before ![[fname-a]] after\n',
      html: '<p>before</p>\n'
          + '<article class="embed-wrapper">\n'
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
          +     'fname-a content\n'
          +   '</div>\n'
          + '</article>\n'
          + '<p>after</p>\n',
    }));

    it('wikiembed; media; image', testRender({
      mkdn: '![[image.png]]\n',
      html: '<figure class="embed-media" src="image.png" alt="image.png">\n'
          +   '<img class="embed-image" src="/image.png" alt="image.png">\n'
          + '</figure>\n',
    }));

    it('wikiembed; media; audio', testRender({
      mkdn: '![[audio.mp3]]\n',
      html: '<figure class="embed-media" src="audio.mp3" alt="audio.mp3">\n'
          +   '<audio class="embed-audio" controls type="audio/mp3" src="/audio.mp3"></audio>\n'
          + '</figure>\n',
    }));

    it('wikiembed; media; video', testRender({
      mkdn: '![[video.mp4]]\n',
      html: '<figure class="embed-media" src="video.mp4" alt="video.mp4">\n'
          +   '<video class="embed-video" controls type="video/mp4" src="/video.mp4"></video>\n'
          + '</figure>\n',
    }));

    it('wikiembed; media; pdf', testRender({
      mkdn: '![[document.pdf]]\n',
      html: '<figure class="embed-media" src="document.pdf" alt="document.pdf">\n'
          +   '<object class="embed-pdf" data="/document.pdf" type="application/pdf">\n'
          +     '<a href="/document.pdf">document.pdf</a>\n'
          +   '</object>\n'
          + '</figure>\n',
    }));

  });

  context('user resolvers', () => {

    it('wikilink; resolved text, href, and doctype', testRender({
      opts: {
        resolveHtmlText: (_env: unknown, fname: string): string => 'Title of ' + fname,
        resolveHtmlHref: (_env: unknown, fname: string): string => '/notes/' + fname,
        resolveDocType: (): string => 'Book Note',
      },
      mkdn: '[[fname-a]]\n',
      html:
        '<p><a class="wiki link doctype__book-note" href="/notes/fname-a" data-href="/notes/fname-a">Title of fname-a</a></p>\n',
    }));

    it('wikiembed; mkdn; resolved content renders inside the embed', testRender({
      opts: { resolveEmbedContent: (): string => '<p>embedded body</p>\n' },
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
          +     '<p>embedded body</p>\n'
          +   '</div>\n'
          + '</article>\n',
    }));

  });

});
