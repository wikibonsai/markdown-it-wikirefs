import assert from 'node:assert/strict';

import type { RenderCtx } from './setup';
import { buildRenderCtx } from './setup';


// malformed-input (failure tier) suite. proves the wikirefs render path DEGRADES
// GRACEFULLY on broken input: it never throws, never hangs (mocha's default timeout
// is the hang guard — the absurdly-long-target case must complete under it), and always
// returns a string. where the parser has established no-match / invalid-match behavior,
// the raw source text (or its recognizable core) passes through into the output — asserted
// with includes-style checks, NOT full-html equality, so this stays robust to html shape.
//
// NB: html-escaping of dangerous chars is deliberately NOT asserted here (that fix is
// pending) — cases 7/8 only assert the render path doesn't crash and that a recognizable
// fragment survives, never the escaped form.

interface MalformedCase {
  descr: string;
  mkdn: string;
  // includes-style passthrough fragments the output must contain (in render order).
  // omit / empty when only no-crash + string is asserted (no established passthrough).
  passthrough?: string[];
}

// data-driven runner. mirrors render.spec's run(): rebuilds the render ctx per test
// (beforeEach), numbers titles `[001]` restarting per run() call. asserts (a) no throw,
// (b) typeof result === 'string', (c) each declared passthrough fragment is present.
function run(getCtx: () => RenderCtx, contextMsg: string, tests: MalformedCase[]): void {
  context(contextMsg, () => {

    let i: number = 0;
    for(const test of tests) {
      const desc: string = `[${('00' + (++i)).slice(-3)}] ` + test.descr;
      it(desc, () => {
        const { md, env }: RenderCtx = getCtx();
        let result: string = '';
        assert.doesNotThrow(() => { result = md.render(test.mkdn, env); });
        assert.strictEqual(typeof result, 'string');
        for(const fragment of (test.passthrough || [])) {
          assert.ok(
            result.includes(fragment),
            `expected output to contain ${JSON.stringify(fragment)}; got ${JSON.stringify(result)}`,
          );
        }
      });
    }

  });
}

const malformedCases: MalformedCase[] = [
  {
    descr: 'wikilink; unclosed; no crash; passthrough',
    mkdn: 'left open [[wikilink\n',
    passthrough: ['[[wikilink'],
  },
  {
    descr: 'wikilink; empty; no crash',
    mkdn: 'an empty [[]] link\n',
    passthrough: ['[[]]'],
  },
  {
    descr: 'wikilink; nested; no crash',
    mkdn: 'nested [[a[[b]]]] link\n',
    passthrough: ['[[b]]'],
  },
  {
    // mild ReDoS smoke: mocha's default timeout is the hang guard here.
    descr: 'wikilink; absurdly long target; no crash; completes',
    mkdn: '[[' + 'a'.repeat(10000) + ']]\n',
    passthrough: ['a'.repeat(10000)],
  },
  {
    descr: 'wikiattr; type no value; no crash',
    mkdn: ':attrtype::\n',
    passthrough: [':attrtype::'],
  },
  {
    descr: 'wikiattr; unclosed list; no crash',
    mkdn: ':attrtype::[[\n',
    passthrough: [':attrtype::[['],
  },
  {
    // escaping of the dangerous chars is NOT asserted (pending fix); only no-crash +
    // that a recognizable fragment of the raw target survives the render path.
    descr: 'target; html-significant chars; no crash; escaping not asserted',
    mkdn: '[[<script>alert(1)</script>]]\n',
    passthrough: ['alert(1)'],
  },
  {
    // escaping not asserted (pending fix) — only no-crash + recognizable fragment.
    descr: 'label; html-significant chars; no crash; escaping not asserted',
    mkdn: '[[fname|"quoted"<label>]]\n',
    passthrough: ['fname'],
  },
  {
    descr: 'mixed; interrupted syntax mid-document; no crash',
    mkdn: 'a valid line of prose\n'
        + '\n'
        + 'left open [[\n'
        + '\n'
        + ':attrtype::\n'
        + '\n'
        + 'trailing prose\n',
    passthrough: ['a valid line of prose', '[[', ':attrtype::', 'trailing prose'],
  },
];

let ctx: RenderCtx;

describe('markdown-it-wikirefs: malformed', () => {

  beforeEach(() => {
    ctx = buildRenderCtx();
  });

  run(() => ctx, 'malformed input degrades gracefully', malformedCases);

});
