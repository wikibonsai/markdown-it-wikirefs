import assert from 'node:assert/strict';

import * as kernel from '@wikibonsai/kernel-contract';

import { WIKI, TYPE } from '../src/lib/const';


// conformance guard: markdown-it-wikirefs keeps its own vocab consts + asserts they align
// with kernel-contract (a devDep only, never imported from src). don't weaken these.

interface ConformCase {
  name: string;
  ours: string;
  kernel: string;
}

function runConform(cases: ConformCase[]): void {
  for (const c of cases) {
    it(c.name, () => {
      assert.strictEqual(c.ours, c.kernel);
    });
  }
}

describe('kernel-contract conformation', () => {

  describe('WIKI (construct kinds: markdown-it rule names / token tags)', () => {

    runConform([
      { name: 'WIKI.ATTR', ours: WIKI.ATTR, kernel: kernel.WIKI.ATTR },
      { name: 'WIKI.LINK', ours: WIKI.LINK, kernel: kernel.WIKI.LINK },
      { name: 'WIKI.EMBED', ours: WIKI.EMBED, kernel: kernel.WIKI.EMBED },
    ]);

  });

  describe('TYPE (type-label vocab: token attr keys)', () => {

    runConform([
      { name: 'TYPE.LINK', ours: TYPE.LINK, kernel: kernel.TYPE.LINK },
    ]);

  });

});
