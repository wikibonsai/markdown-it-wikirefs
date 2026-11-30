import assert from 'node:assert/strict';

import * as kernel from '@wikibonsai/kernel-contract';

import { WIKI, TYPE } from '../../src/lib/const';


// the local WIKI/TYPE consts match kernel-contract (a devDep only, never imported from src)
interface ConformCase {
  ours: string;
  kernel: string;
}

describe('kernel-contract conformation', () => {

  const testConform = (params: ConformCase) => (): void => {
    assert.strictEqual(params.ours, params.kernel);
  };

  describe('WIKI (construct kinds: markdown-it rule names / token tags)', () => {

    it('WIKI.ATTR', testConform({ ours: WIKI.ATTR, kernel: kernel.WIKI.ATTR }));

    it('WIKI.LINK', testConform({ ours: WIKI.LINK, kernel: kernel.WIKI.LINK }));

    it('WIKI.EMBED', testConform({ ours: WIKI.EMBED, kernel: kernel.WIKI.EMBED }));

  });

  describe('TYPE (type-label vocab: token attr keys)', () => {

    it('TYPE.LINK', testConform({ ours: TYPE.LINK, kernel: kernel.TYPE.LINK }));

  });

});
