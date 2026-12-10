// note:
// other tests use the ESM build (index.js).
// This spec verifies the CJS build is consumable (here via ESM import).
// True require() consumption is tested by test/require-check.mjs, which loads the
// CJS build through require().

import assert from 'node:assert/strict';
import type MarkdownIt from 'markdown-it';
import markdown from 'markdown-it';
// the cjs build has no declaration file of its own; dist/index.d.ts types the package
// @ts-expect-error: no declaration file for the cjs build
import wikirefs_cjs from '../../dist/index.cjs.js';
import type wikirefs_types from '../../dist/index';

// setup

const wikirefs_plugin: typeof wikirefs_types = wikirefs_cjs;
let md: MarkdownIt;

describe('cjs build', () => {

  beforeEach(() => {
    md = markdown().use(wikirefs_plugin);
  });

  it('is consumable (ESM import of CJS build) and renders wiki links', () => {
    assert.strictEqual(
      md.render('[[fname-a]]'),
      '<p><a class="wiki link" href="/fname-a" data-href="/fname-a">fname a</a></p>\n',
    );
  });

});
