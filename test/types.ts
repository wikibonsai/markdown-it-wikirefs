import { WikiRefsOptions } from '../src/util/types';


// markdown-it's WikiRefsOptions nests REQUIRED sub-objects (OptCssNames, OptAttr, ...), so a
// plain Partial only makes the top level optional — a config case that overrides one cssName
// wouldn't type-check. DeepPartial makes the whole tree optional, which is what config cases
// actually supply.
export type DeepPartial<T> = T extends object ? { [P in keyof T]?: DeepPartial<T[P]> } : T;

export interface TestCase {
  descr: string,               // test name — a terse tree-of-terms leaf (sits under the run() group)
  error?: boolean,             // test reflects an error state
  opts?: DeepPartial<WikiRefsOptions>, // plugin options
  mkdn: string,                // markdown input
  html: string,                // html output
}
