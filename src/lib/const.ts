// markdown-it-wikirefs' OWN vocab consts (markdown-it rule names / token tags + the
// 'linktype' token attr key; decorated token types like 'wikilink_open' re-spell these
// stems). Kept local so this package needs no runtime dep on kernel-contract --
// test/kernel-alignment (kernel-contract = devDep only) asserts these align with the
// kernel spec.

export const WIKI: { readonly ATTR: 'wikiattr'; readonly LINK: 'wikilink'; readonly EMBED: 'wikiembed' } = {
  ATTR  : 'wikiattr',
  LINK  : 'wikilink',
  EMBED : 'wikiembed',
};

export const TYPE: { readonly LINK: 'linktype' } = {
  LINK : 'linktype',
};
