// Loads the CommonJS build through require(), the way a CJS consumer does, and
// checks it renders a wikilink. Runs after mocha in `yarn test`.

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const MarkdownIt = require('markdown-it');
const wikirefs_plugin = require('../dist/index.cjs.js');

const md = MarkdownIt().use(wikirefs_plugin);
const out = md.render('[[fname-a]]');
const expected = '<p><a class="wiki link" href="/fname-a" data-href="/fname-a">fname a</a></p>\n';

if (out !== expected) {
  throw new Error(`require-check.mjs: expected\n${expected}\ngot\n${out}`);
}
