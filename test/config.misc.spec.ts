import assert from 'node:assert/strict';

import type { WikiRefsOptions } from '../src/util/types';
import { buildMd } from './setup';


describe('config; misc', () => {

  // with addEmbed set: the hook fires once and the hoist leaves no stray <p></p>
  it('embed w/ addEmbed set; single metadata call + no stray <p>', () => {
    const calls: unknown[][] = [];
    const capture = (...args: unknown[]): void => { calls.push(args); };
    const md: (src: string) => string = buildMd({ addEmbed: capture } as Partial<WikiRefsOptions>);
    const actlHtml: string = md('![[fname-a]]\n');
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

  // render:false consumes the attr line and emits no attrbox, so the document is empty
  it('attrbox render disabled', () => {
    const md: (src: string) => string = buildMd({ attrs: { enable: true, render: false } });
    const actlHtml: string = md(':attrtype::[[fname-a]]\n');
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
