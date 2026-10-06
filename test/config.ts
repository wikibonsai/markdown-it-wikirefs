import { makeMockOptsForRenderOnly as sharedMockOpts } from '@wikibonsai/wikirefs-spec';

import type { WikiRefsOptions } from '../src/util/types';

// mockOpts — the render-only resolvers live in wikirefs-spec now (was duplicated
// per-parser). markdown-it resolvers are env-first, so adapt the shared
// (filename)-only helper to markdown-it's (env, filename) signature.
export function makeMockOptsForRenderOnly(opts?: { docTypes?: boolean }): Partial<WikiRefsOptions> {
  const shared = sharedMockOpts();
  return {
    resolveHtmlText: (_env: any, filename: string): (string | undefined) => shared.resolveHtmlText(filename),
    resolveHtmlHref: (_env: any, filename: string): (string | undefined) => shared.resolveHtmlHref(filename),
    resolveMkdnHeader: (_env: any, filename: string, header: string): (boolean | undefined) => shared.resolveMkdnHeader(filename, header),
    // opt-in (wikiDocTypeCases) — the main suites run WITHOUT a doctype resolver
    ...(opts?.docTypes ? {
      resolveDocType: (_env: any, filename: string): (string | undefined) => shared.resolveDocType(filename),
    } : {}),
  };
}
