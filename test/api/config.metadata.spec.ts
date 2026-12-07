import assert from 'node:assert/strict';

import type { WikiRefsOptions } from '../../src';
import { buildMd } from '../setup';


/**
 * metadata hooks: each case asserts the captured call args with the leading env dropped
 * the header arg is the raw header text (unslugified) and is passed even when undefined
 */
interface MetaCase {
  hook: 'addAttr' | 'addLink' | 'addEmbed';    // metadata option function under test
  mkdn: string;                                // markdown input
  calls: unknown[][];                          // expected captured call arg-tuples (env dropped)
}

describe('config; metadata', () => {

  const testMeta = (params: MetaCase) => (): void => {
    const calls: unknown[][] = [];
    const capture = (_env: unknown, ...args: unknown[]): void => { calls.push(args); };
    buildMd({ [params.hook]: capture } as Partial<WikiRefsOptions>)(params.mkdn);
    assert.deepStrictEqual(calls, params.calls);
  };

  it('addAttr', testMeta({
    hook: 'addAttr',
    mkdn: ':attrtype::[[fname-a]]\n',
    calls: [['attrtype', 'fname-a']],
  }));

  it('addLink', testMeta({
    hook: 'addLink',
    mkdn: ':linktype1::[[fname-a]].',
    calls: [['linktype1', 'fname-a', undefined]],
  }));

  it('addLink; w/ header', testMeta({
    hook: 'addLink',
    mkdn: ':linktype1::[[fname-a#header-text]].',
    calls: [['linktype1', 'fname-a', 'header-text']],
  }));

  it('addEmbed', testMeta({
    hook: 'addEmbed',
    mkdn: '![[fname-a]]\n',
    calls: [['fname-a', undefined]],
  }));

  it('addEmbed; w/ header', testMeta({
    hook: 'addEmbed',
    mkdn: '![[fname-a#header-text]]\n',
    calls: [['fname-a', 'header-text']],
  }));

});
