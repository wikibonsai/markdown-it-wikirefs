import assert from 'node:assert/strict';

import type { ConfigCase } from '../types';
import { buildMd } from '../setup';


describe('config; css class names', () => {

  const testCss = (params: ConfigCase) => (): void => {
    const actlHtml: string = buildMd(params.opts)(params.mkdn);
    assert.strictEqual(actlHtml, params.html);
  };

  context('overrides', () => {

    it('wiki', testCss({
      opts: { cssNames: { wiki: 'custom-wiki' } },
      mkdn: ':attrtype::[[fname-a]]\n',
      html: '<aside class="attrbox">\n'
          +   '<dl>\n'
          +     '<div class="attr-item">\n'
          +       '<dt class="reftype__attrtype">attrtype</dt>\n'
          +       '<dd><a class="attr custom-wiki" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a></dd>\n'
          +     '</div>\n'
          +   '</dl>\n'
          + '</aside>\n',
    }));

    it('invalid', testCss({
      opts: {
        cssNames: { invalid: 'custom-invalid' },
        resolveHtmlHref: (): string | undefined => undefined,
      },
      mkdn: ':attrtype::[[fname-a]]\n',
      html: '<aside class="attrbox">\n'
          +   '<dl>\n'
          +     '<div class="attr-item">\n'
          +       '<dt class="reftype__attrtype">attrtype</dt>\n'
          +       '<dd><a class="attr wiki custom-invalid">[[fname-a]]</a></dd>\n'
          +     '</div>\n'
          +   '</dl>\n'
          + '</aside>\n',
    }));

    it('attr', testCss({
      opts: { cssNames: { attr: 'custom-attr' } },
      mkdn: ':attrtype::[[fname-a]]\n',
      html: '<aside class="attrbox">\n'
          +   '<dl>\n'
          +     '<div class="attr-item">\n'
          +       '<dt class="reftype__attrtype">attrtype</dt>\n'
          +       '<dd><a class="custom-attr wiki" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a></dd>\n'
          +     '</div>\n'
          +   '</dl>\n'
          + '</aside>\n',
    }));

    it('link', testCss({
      opts: { cssNames: { link: 'custom-link' } },
      mkdn: '[[fname-a]]\n',
      html:
        '<p><a class="wiki custom-link" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a></p>\n',
    }));

    it('type', testCss({
      opts: { cssNames: { type: 'custom-type' } },
      mkdn: ':linktype1::[[fname-a]].',
      html: '<p>'
          +   '<a class="wiki link custom-type reftype__linktype1" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">'
          +     'title a'
          +   '</a>'
          +   '.'
          + '</p>\n',
    }));

    it('embed', testCss({
      opts: { cssNames: { embed: 'custom-embed' } },
      mkdn: '![[fname-a]]\n',
      html: '<article class="embed-wrapper">\n'
          +   '<div class="embed-title">\n'
          +     '<a class="wiki custom-embed" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">\n'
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
          + '</article>\n',
    }));

    it('reftype', testCss({
      opts: { cssNames: { reftype: 'custom-reftype__' } },
      mkdn: ':attrtype::[[fname-a]]\n',
      html: '<aside class="attrbox">\n'
          +   '<dl>\n'
          +     '<div class="attr-item">\n'
          +       '<dt class="custom-reftype__attrtype">attrtype</dt>\n'
          +       '<dd><a class="attr wiki" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a></dd>\n'
          +     '</div>\n'
          +   '</dl>\n'
          + '</aside>\n',
    }));

    it('doctype', testCss({
      opts: {
        cssNames: { doctype: 'custom-doctype__' },
        resolveDocType: (): string | undefined => 'note',
      },
      mkdn: ':attrtype::[[fname-a]]\n',
      html: '<aside class="attrbox">\n'
          +   '<dl>\n'
          +     '<div class="attr-item">\n'
          +       '<dt class="reftype__attrtype">attrtype</dt>\n'
          +       '<dd>'
          +         '<a class="attr wiki custom-doctype__note" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">'
          +           'title a'
          +         '</a>'
          +       '</dd>\n'
          +     '</div>\n'
          +   '</dl>\n'
          + '</aside>\n',
    }));

    it('attrbox', testCss({
      opts: { cssNames: { attrbox: 'custom-attrbox' } },
      mkdn: ':attrtype::[[fname-a]]\n',
      html: '<aside class="custom-attrbox">\n'
          +   '<dl>\n'
          +     '<div class="attr-item">\n'
          +       '<dt class="reftype__attrtype">attrtype</dt>\n'
          +       '<dd><a class="attr wiki" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a></dd>\n'
          +     '</div>\n'
          +   '</dl>\n'
          + '</aside>\n',
    }));

    it('attrItem', testCss({
      opts: { cssNames: { attrItem: 'custom-attr-item' } },
      mkdn: ':attrtype::[[fname-a]]\n',
      html: '<aside class="attrbox">\n'
          +   '<dl>\n'
          +     '<div class="custom-attr-item">\n'
          +       '<dt class="reftype__attrtype">attrtype</dt>\n'
          +       '<dd><a class="attr wiki" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">title a</a></dd>\n'
          +     '</div>\n'
          +   '</dl>\n'
          + '</aside>\n',
    }));

    it('embedWrapper', testCss({
      opts: { cssNames: { embedWrapper: 'custom-embed-wrapper' } },
      mkdn: '![[fname-a]]\n',
      html: '<article class="custom-embed-wrapper">\n'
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
          + '</article>\n',
    }));

    it('embedTitle', testCss({
      opts: { cssNames: { embedTitle: 'custom-embed-title' } },
      mkdn: '![[fname-a]]\n',
      html: '<article class="embed-wrapper">\n'
          +   '<div class="custom-embed-title">\n'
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
          + '</article>\n',
    }));

    it('embedLink', testCss({
      opts: { cssNames: { embedLink: 'custom-embed-link' } },
      mkdn: '![[fname-a]]\n',
      html: '<article class="embed-wrapper">\n'
          +   '<div class="embed-title">\n'
          +     '<a class="wiki embed" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">\n'
          +       'title a\n'
          +     '</a>\n'
          +   '</div>\n'
          +   '<div class="custom-embed-link">\n'
          +     '<a class="embed-link-icon" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">\n'
          +       '<i class="link-icon"></i>\n'
          +     '</a>\n'
          +   '</div>\n'
          +   '<div class="embed-content">\n'
          +     'fname-a content\n'
          +   '</div>\n'
          + '</article>\n',
    }));

    it('embedContent', testCss({
      opts: { cssNames: { embedContent: 'custom-embed-content' } },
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
          +   '<div class="custom-embed-content">\n'
          +     'fname-a content\n'
          +   '</div>\n'
          + '</article>\n',
    }));

    it('embedLinkIcon', testCss({
      opts: { cssNames: { embedLinkIcon: 'custom-embed-link-icon' } },
      mkdn: '![[fname-a]]\n',
      html: '<article class="embed-wrapper">\n'
          +   '<div class="embed-title">\n'
          +     '<a class="wiki embed" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">\n'
          +       'title a\n'
          +     '</a>\n'
          +   '</div>\n'
          +   '<div class="embed-link">\n'
          +     '<a class="custom-embed-link-icon" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">\n'
          +       '<i class="link-icon"></i>\n'
          +     '</a>\n'
          +   '</div>\n'
          +   '<div class="embed-content">\n'
          +     'fname-a content\n'
          +   '</div>\n'
          + '</article>\n',
    }));

    it('linkIcon', testCss({
      opts: { cssNames: { linkIcon: 'custom-link-icon' } },
      mkdn: '![[fname-a]]\n',
      html: '<article class="embed-wrapper">\n'
          +   '<div class="embed-title">\n'
          +     '<a class="wiki embed" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">\n'
          +       'title a\n'
          +     '</a>\n'
          +   '</div>\n'
          +   '<div class="embed-link">\n'
          +     '<a class="embed-link-icon" href="/tests/fixtures/fname-a" data-href="/tests/fixtures/fname-a">\n'
          +       '<i class="custom-link-icon"></i>\n'
          +     '</a>\n'
          +   '</div>\n'
          +   '<div class="embed-content">\n'
          +     'fname-a content\n'
          +   '</div>\n'
          + '</article>\n',
    }));

    it('embedMedia', testCss({
      opts: { cssNames: { embedMedia: 'custom-embed-media' } },
      mkdn: '![[image.png]]\n',
      html: '<figure class="custom-embed-media" src="image.png" alt="image.png">\n'
          +   '<img class="embed-image" src="/tests/fixtures/image.png" alt="image.png">\n'
          + '</figure>\n',
    }));

    it('embedAudio', testCss({
      opts: { cssNames: { embedAudio: 'custom-embed-audio' } },
      mkdn: '![[audio.mp3]]\n',
      html: '<figure class="embed-media" src="audio.mp3" alt="audio.mp3">\n'
          +   '<audio class="custom-embed-audio" controls type="audio/mp3" src="/tests/fixtures/audio.mp3"></audio>\n'
          + '</figure>\n',
    }));

    it('embedImage', testCss({
      opts: { cssNames: { embedImage: 'custom-embed-image' } },
      mkdn: '![[image.png]]\n',
      html: '<figure class="embed-media" src="image.png" alt="image.png">\n'
          +   '<img class="custom-embed-image" src="/tests/fixtures/image.png" alt="image.png">\n'
          + '</figure>\n',
    }));

    it('embedPDF', testCss({
      opts: { cssNames: { embedPDF: 'custom-embed-pdf' } },
      mkdn: '![[pdf-doc.pdf]]\n',
      html: '<figure class="embed-media" src="pdf-doc.pdf" alt="pdf-doc.pdf">\n'
          +   '<object class="custom-embed-pdf" data="" type="application/pdf">\n'
          +     '<a href="">pdf-doc.pdf</a>\n'
          +   '</object>\n'
          + '</figure>\n',
    }));

    it('embedVideo', testCss({
      opts: { cssNames: { embedVideo: 'custom-embed-video' } },
      mkdn: '![[video.mp4]]\n',
      html: '<figure class="embed-media" src="video.mp4" alt="video.mp4">\n'
          +   '<video class="custom-embed-video" controls type="video/mp4" src="/tests/fixtures/video.mp4"></video>\n'
          + '</figure>\n',
    }));

  });

});
