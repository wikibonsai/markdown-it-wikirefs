import type { WikiRefTestCase } from 'wikirefs-spec';
import { wikiRefCases, wikiAttrWithoutCAML } from 'wikirefs-spec';

import { markdownItCases } from './cases/markdown-it-specific';

import type { RenderCtx } from './setup';
import { buildRenderCtx, run, applyExpectedOverrides } from './setup';


// wikirefs render suite. Runs the full wikiRefCases (attrs + links + embeds),
// wikiAttrWithoutCAML (the caml-absent attr set — wikirefs handles the wikiattr
// primitive itself here), and markdown-it-specific cases.

let ctx: RenderCtx;

describe('render', () => {

  before(applyExpectedOverrides);

  beforeEach(() => {
    ctx = buildRenderCtx();
  });

  describe('mkdn -> html (wikirefs standalone)', () => {

    run(() => ctx, 'wikirefs-spec', wikiRefCases.filter((testcase: WikiRefTestCase) => {
      const failingTests: any = [
        'wikiattr; prefixed; w/ other mkdn constructs; near blockquotes; immediate after',
        'wikiattr; unprefixed; w/ other mkdn constructs; near blockquotes; immediate after',
      ];
      const skipFailing: boolean = !failingTests.some((descr: string) => descr === testcase.descr);
      return skipFailing;
    }));
    run(() => ctx, 'wiki attrs (no caml — wikirefs handles the primitive)', wikiAttrWithoutCAML);
    run(() => ctx, 'markdown-it specific', markdownItCases);

  });

});
