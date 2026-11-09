import { defu } from 'defu';
import type MarkdownIt from 'markdown-it';
import markdown from 'markdown-it';
import footnote from 'markdown-it-footnote';

import type { TestFileData } from '@wikibonsai/wikirefs-spec';
import { fileDataMap } from '@wikibonsai/wikirefs-spec';
import * as wikirefs from '@wikibonsai/wikirefs';
import * as twine from '@wikibonsai/twine-utils';

import wikirefs_plugin from '../src';
import type { WikiRefsOptions } from '../src/util/types';
import type { DeepPartial } from './types';
import { makeMockOptsForRenderOnly } from './config';


// shared render-test setup. wikirefs stands alone here — caml is not co-registered
// (caml + wikirefs interop is tested from the caml side, in markdown-it-caml). this file
// owns the pipeline BUILDERS only — buildRenderCtx (the recursive embed resolver, used by
// render.spec) and buildMd (the config helper). the render runner + expected-html
// overrides live in render.spec.ts.

export interface RenderCtx {
  md: MarkdownIt;
  env: any;
}

// build a wikirefs render pipeline. footnote is loaded for the gfm-footnote fixtures.
// the embed resolver recursively renders embedded fixture content (with cycle detection
// + header-section extraction).
export function buildRenderCtx(ctxOpts?: { docTypes?: boolean }): RenderCtx {
  const env: any = { absPath: '/tests/fixtures/file-with-wikilink.md' };
  let md: MarkdownIt = markdown().use(footnote as any);
  md = md.use(wikirefs_plugin, {
    ...makeMockOptsForRenderOnly(ctxOpts),
    // todo: 'inCycle'
    // note: it ain't pretty, but it gets the job done...
    resolveEmbedContent: (rEnv: any, filename: string, hText?: string | undefined): (string | undefined) => {
      // markdown-only
      if (wikirefs.isMedia(filename)) { return; }
      // cycle detection
      if (!rEnv.cycleStack) {
        rEnv.cycleStack = [];
      } else {
        if (rEnv.cycleStack.includes(filename)) {
          // reset stack before leaving
          delete rEnv.cycleStack;
          return 'cycle detected';
        }
      }
      rEnv.cycleStack.push(filename);
      // get content
      const fakeFile: TestFileData | undefined = fileDataMap.find((fileData: TestFileData) => fileData.filename === filename);
      let mkdnContent: string | undefined = fakeFile ? fakeFile.content : undefined;
      if (mkdnContent !== undefined && hText !== undefined && hText.length > 0) {
        mkdnContent = twine.getHeaderSection(mkdnContent, hText);
      }
      let htmlContent: string | undefined;
      if (mkdnContent === undefined) {
        htmlContent = undefined;
      } else if (mkdnContent.length === 0) {
        htmlContent = '';
      } else {
        // reset attrs for embeds
        rEnv.attrs = {};
        htmlContent = md.render(mkdnContent, rEnv);
      }
      // reset stack before leaving
      delete rEnv.cycleStack;
      return htmlContent;
    },
  });
  return { md, env };
}

// build a config render pipeline: per-case `extraOpts` layered over the render-only mock
// base (defu: extraOpts wins). the plugin's default resolveEmbedContent (`${fname} content`,
// or `${fname} content at ${hText}` for a header embed) supplies embed bodies, so no
// recursive resolver is needed for config cases.
export function buildMd(extraOpts: DeepPartial<WikiRefsOptions> = {}): (src: string) => string {
  const opts: Partial<WikiRefsOptions> = defu(extraOpts, makeMockOptsForRenderOnly()) as Partial<WikiRefsOptions>;
  const md: MarkdownIt = markdown().use(wikirefs_plugin, opts);
  return (src: string): string => md.render(src);
}
