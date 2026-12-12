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


// pipeline builders: buildRenderCtx (recursive embed resolver) and buildMd (config helper)
// caml is not registered here

export interface RenderCtx {
  md: MarkdownIt;
  env: any;
}

/**
 * footnote is loaded for the gfm fixtures; the embed resolver renders fixture content recursively
 */
export function buildRenderCtx(ctxOpts?: { docTypes?: boolean }): RenderCtx {
  const env: any = { absPath: '/tests/fixtures/file-with-wikilink.md' };
  let md: MarkdownIt = markdown().use(footnote as any);
  md = md.use(wikirefs_plugin, {
    ...makeMockOptsForRenderOnly(ctxOpts),
    // todo: 'inCycle'
    // note: it ain't pretty, but it gets the job done...
    resolveEmbedContent: (
      rEnv: any,
      filename: string,
      hText?: string | undefined,
    ): (string | undefined) => {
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
      const fakeFile: TestFileData | undefined = fileDataMap.find(
        (fileData: TestFileData) => fileData.filename === filename,
      );
      let mkdnContent: string | undefined = fakeFile ? fakeFile.content : undefined;
      if (mkdnContent !== undefined && hText !== undefined && hText.length > 0) {
        mkdnContent = twine.getHeaderSection(hText, mkdnContent);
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

/** per-case extraOpts layered over the render-only mock base (defu: extraOpts wins) */
export function buildMd(extraOpts: DeepPartial<WikiRefsOptions> = {}): (src: string) => string {
  const opts: Partial<WikiRefsOptions> = defu(
    extraOpts,
    makeMockOptsForRenderOnly(),
  ) as Partial<WikiRefsOptions>;
  const md: MarkdownIt = markdown().use(wikirefs_plugin, opts);
  return (src: string): string => md.render(src);
}
