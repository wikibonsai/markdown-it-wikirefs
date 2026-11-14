import assert from 'node:assert/strict';

import type { WikiRefsOptions } from '../src/util/types';
import { buildMd } from './setup';


describe('config; misc', () => {

  // regression: an embed rendered WITH addEmbed set. the inline rule used to also emit a
  // metadata_wikiembed token (on top of the hoist rule's), which double-fired addEmbed AND
  // left an orphaned token the hoist wrapped in a stray trailing <p></p>. this is the one
  // combination the rest of the suite never exercises — HTML-asserting cases omit addEmbed,
  // and config.metadata sets addEmbed but only checks captured args, not html.
  it('embed w/ addEmbed set; single metadata call + no stray <p>', () => {
    const calls: unknown[][] = [];
    const capture = (...args: unknown[]): void => { calls.push(args); };
    const actlHtml: string = buildMd({ addEmbed: capture } as Partial<WikiRefsOptions>)('![[fname-a]]\n');
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(actlHtml,
      '<article class="embed-wrapper">\n'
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
    + '</article>\n');
  });

  // attrs enabled but render:false — the attr line is still consumed (stripped from the
  // body during preprocess) but no attrbox is emitted, so the whole document is empty.
  it('attrbox render disabled', () => {
    const actlHtml: string = buildMd({ attrs: { enable: true, render: false } })(':attrtype::[[fname-a]]\n');
    assert.strictEqual(actlHtml, '');
  });

  // custom errorContent surfaces when the resolver yields nothing for the embed.
  it('error content', () => {
    const actlHtml: string = buildMd({
      embeds: { errorContent: 'Custom Error Content' },
      resolveEmbedContent: (): string | undefined => undefined,
    })('![[fname-a]]\n');
    assert.strictEqual(actlHtml,
      '<article class="embed-wrapper">\n'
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
    +     'Custom Error Content\'fname-a\'\n'
    +   '</div>\n'
    + '</article>\n');
  });

});
