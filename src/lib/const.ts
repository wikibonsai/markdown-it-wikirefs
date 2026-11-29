/**
 * markdown-it rule names, token tags, and the 'linktype' token attr key.
 * test/kernel-conform.spec.ts checks them against kernel-contract.
 */

export const WIKI: {
  readonly ATTR: 'wikiattr';
  readonly LINK: 'wikilink';
  readonly EMBED: 'wikiembed';
} = {
  ATTR  : 'wikiattr',
  LINK  : 'wikilink',
  EMBED : 'wikiembed',
};

export const TYPE: { readonly LINK: 'linktype' } = {
  LINK : 'linktype',
};
