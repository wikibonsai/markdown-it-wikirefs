/**
 * markdown-it-wikirefs' own vocab consts: markdown-it rule names / token tags
 * and the 'linktype' token attr key (decorated token types like 'wikilink_open'
 * re-spell these stems). Kept local so the package needs no runtime dep on
 * kernel-contract; test/kernel-conform.spec.ts asserts they align with it.
 */

export const WIKI: { readonly ATTR: 'wikiattr'; readonly LINK: 'wikilink'; readonly EMBED: 'wikiembed' } = {
  ATTR  : 'wikiattr',
  LINK  : 'wikilink',
  EMBED : 'wikiembed',
};

export const TYPE: { readonly LINK: 'linktype' } = {
  LINK : 'linktype',
};
