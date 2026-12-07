import assert from 'node:assert/strict';

import type { RenderCtx } from '../setup';
import { buildRenderCtx } from '../setup';


/**
 * failure tier: broken input never throws and always renders a string
 * passthrough fragments are checked with includes, not full-html equality
 */
interface MalformedCase {
  mkdn: string;
  passthrough?: string[];      // fragments the output must contain, in render order
}

let ctx: RenderCtx;

describe('markdown-it-wikirefs: malformed', () => {

  beforeEach(() => {
    ctx = buildRenderCtx();
  });

  const testMalformed = (params: MalformedCase) => (): void => {
    const { md, env }: RenderCtx = ctx;
    let result: string = '';
    assert.doesNotThrow(() => { result = md.render(params.mkdn, env); });
    assert.strictEqual(typeof result, 'string');
    for (const fragment of (params.passthrough || [])) {
      assert.ok(
        result.includes(fragment),
        `expected output to contain ${JSON.stringify(fragment)}; got ${JSON.stringify(result)}`,
      );
    }
  };

  context('malformed input degrades gracefully', () => {

    it('wikilink; unclosed; no crash; passthrough', testMalformed({
      mkdn: 'left open [[wikilink\n',
      passthrough: ['[[wikilink'],
    }));

    it('wikilink; empty; no crash', testMalformed({
      mkdn: 'an empty [[]] link\n',
      passthrough: ['[[]]'],
    }));

    it('wikilink; nested; no crash', testMalformed({
      mkdn: 'nested [[a[[b]]]] link\n',
      passthrough: ['[[b]]'],
    }));

    // mild ReDoS smoke: mocha's default timeout is the hang guard here.
    it('wikilink; absurdly long target; no crash; completes', testMalformed({
      mkdn: '[[' + 'a'.repeat(10000) + ']]\n',
      passthrough: ['a'.repeat(10000)],
    }));

    it('wikiattr; type no value; no crash', testMalformed({
      mkdn: ':attrtype::\n',
      passthrough: [':attrtype::'],
    }));

    it('wikiattr; unclosed list; no crash', testMalformed({
      mkdn: ':attrtype::[[\n',
      passthrough: [':attrtype::[['],
    }));

    it('target; html-significant chars; no crash; the text inside survives', testMalformed({
      mkdn: '[[<script>alert(1)</script>]]\n',
      passthrough: ['alert(1)'],
    }));

    it('label; html-significant chars; no crash; the text inside survives', testMalformed({
      mkdn: '[[fname|"quoted"<label>]]\n',
      passthrough: ['fname'],
    }));

    it('mixed; interrupted syntax mid-document; no crash', testMalformed({
      mkdn: 'a valid line of prose\n'
          + '\n'
          + 'left open [[\n'
          + '\n'
          + ':attrtype::\n'
          + '\n'
          + 'trailing prose\n',
      passthrough: ['a valid line of prose', '[[', ':attrtype::', 'trailing prose'],
    }));

  });

});
