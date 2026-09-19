import assert from 'node:assert/strict';

import * as kernel from '@wikibonsai/kernel-contract';

import { WIKI, TYPE } from '../src/lib/const';


// conformance guard: markdown-it-wikirefs keeps its own vocab consts + asserts they align
// with kernel-contract (a devDep only, never imported from src). don't weaken these.

describe('kernel-contract conformation', () => {

  describe('WIKI (construct kinds: markdown-it rule names / token tags)', () => {

    it('WIKI.ATTR', () => {
      assert.strictEqual(WIKI.ATTR, kernel.WIKI.ATTR);
    });

    it('WIKI.LINK', () => {
      assert.strictEqual(WIKI.LINK, kernel.WIKI.LINK);
    });

    it('WIKI.EMBED', () => {
      assert.strictEqual(WIKI.EMBED, kernel.WIKI.EMBED);
    });

  });

  describe('TYPE (type-label vocab: token attr keys)', () => {

    it('TYPE.LINK', () => {
      assert.strictEqual(TYPE.LINK, kernel.TYPE.LINK);
    });

  });

});
