import { WikiRefsOptions } from '../src/util/types';


/** nested option objects are required; a one-key cssNames override needs the whole tree optional */
export type DeepPartial<T> = T extends object ? { [P in keyof T]?: DeepPartial<T[P]> } : T;

export interface TestCase {
  descr: string,               // test name: a terse tree-of-terms leaf under the run() group
  error?: boolean,             // test reflects an error state
  opts?: DeepPartial<WikiRefsOptions>, // plugin options
  mkdn: string,                // markdown input
  html: string,                // html output
}

/** a config case; the it() title names it */
export interface ConfigCase {
  opts?: DeepPartial<WikiRefsOptions>, // plugin options
  mkdn: string,                        // markdown input
  html: string,                        // html output
}
