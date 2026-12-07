import { makeMockOptsForRenderOnly as sharedMockOpts } from '@wikibonsai/wikirefs-spec';

import type { WikiRefsOptions } from '../src/util/types';

/** adapts wikirefs-spec's (filename) resolvers to markdown-it's (env, filename) signature */
export function makeMockOptsForRenderOnly(opts?: { docTypes?: boolean }): Partial<WikiRefsOptions> {
  const shared = sharedMockOpts();
  return {
    resolveHtmlText: (_env: any, filename: string): (string | undefined) => shared.resolveHtmlText(filename),
    resolveHtmlHref: (_env: any, filename: string): (string | undefined) => shared.resolveHtmlHref(filename),
    resolveMkdnHeader: (_env: any, filename: string, header: string): (boolean | undefined) => shared.resolveMkdnHeader(filename, header),
    // opt-in (wikiDocTypeCases): the main suites run without a doctype resolver
    ...(opts?.docTypes ? {
      resolveDocType: (_env: any, filename: string): (string | undefined) => shared.resolveDocType(filename),
    } : {}),
  };
}
