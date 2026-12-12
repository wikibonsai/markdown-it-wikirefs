/** option types for the wikirefs plugin and its per-kind sub-plugins */

import type MarkdownIt from 'markdown-it/lib';


interface OptCssNames {
  // ref (all); 'a' html tag
  wiki: string;
  invalid: string;
  // kind
  attr: string;
  link: string;
  type: string;
  embed: string;
  header?: string;
  // types
  reftype: string;
  doctype: string;
  // attr
  attrbox: string;
  attrItem: string;
  // embed
  embedWrapper: string;
  embedTitle: string;
  embedLink: string;
  linkIcon: string;
  embedContent: string;
  embedLinkIcon: string;
  // media kind
  embedMedia: string;
  embedAudio: string;
  embedImage: string;
  embedPDF: string;
  embedVideo: string;
}

interface OptAttr {
  enable: boolean;
  render: boolean;
  title: string;
}

interface OptLink {
  enable: boolean;
}

interface OptEmbed {
  enable: boolean;
  title: string;
  errorContent: string;
}

/** the options the wikirefs plugin takes */
export interface WikiRefsOptions extends MarkdownIt.Options {
  prepFile?: (env: any) => void;
  // render functions    // function declaration expectations below...
  resolveHtmlText: (env: any, fname: string) => string | undefined;
  resolveHtmlHref: (env: any, fname: string) => string | undefined;
  resolveDocType?: (env: any, fname: string) => string | undefined;
  /** false = invalid header on a valid file (renders the invalid header anchor); else unchanged */
  resolveMkdnHeader?: (env: any, fname: string, header: string) => boolean | undefined;
  // embed-only
  resolveEmbedContent: (env: any, fname: string, hText?: string | undefined) => string | undefined;
  // metadata functions
  addAttr?: (env: any, attrtype: string, fname: string) => void;
  addLink?: (env: any, linktype: string, fname: string, header?: string) => void;
  addEmbed?: (env: any, fname: string, header?: string) => void;
  // render opts
  baseUrl: string;
  cssNames: OptCssNames;
  // wiki kind options
  attrs: OptAttr;
  links: OptLink;
  embeds: OptEmbed;
}

/** the options a caller passes the wikirefs plugin: any WikiRefsOptions field, each optional */
export interface WikiRefsOptionOverrides extends MarkdownIt.Options {
  prepFile?: (env: any) => void;
  // render functions
  resolveHtmlText?: (env: any, fname: string) => string | undefined;
  resolveHtmlHref?: (env: any, fname: string) => string | undefined;
  resolveDocType?: (env: any, fname: string) => string | undefined;
  resolveMkdnHeader?: (env: any, fname: string, header: string) => boolean | undefined;
  // embed-only
  resolveEmbedContent?: (env: any, fname: string, hText?: string | undefined) => string | undefined;
  // metadata functions
  addAttr?: (env: any, attrtype: string, fname: string) => void;
  addLink?: (env: any, linktype: string, fname: string, header?: string) => void;
  addEmbed?: (env: any, fname: string, header?: string) => void;
  // render opts
  baseUrl?: string;
  cssNames?: OptCssNames;
  // wiki kind options
  attrs?: OptAttr;
  links?: OptLink;
  embeds?: OptEmbed;
}

/** the options the `wikiattrs` sub-plugin takes */
export interface WikiAttrsOptions extends MarkdownIt.Options {
  prepFile?: (env: any) => void;
  // render functions    // function declaration expectations below...
  resolveHtmlText: (env: any, fname: string) => string | undefined;
  resolveHtmlHref: (env: any, fname: string) => string | undefined;
  resolveDocType?: (env: any, fname: string) => string | undefined;
  /** false = invalid header on a valid file (renders the invalid header anchor); else unchanged */
  resolveMkdnHeader?: (env: any, fname: string, header: string) => boolean | undefined;
  // metadata functions
  addAttr?: (env: any, attrtype: string, fname: string) => void;
  // render opts
  baseUrl: string;
  cssNames: OptCssNames;
  // wiki kind options
  attrs: OptAttr;
}

/** the options the `wikilinks` sub-plugin takes */
export interface WikiLinksOptions extends MarkdownIt.Options {
  prepFile?: (env: any) => void;
  // render functions    // function declaration expectations below...
  resolveHtmlText: (env: any, fname: string) => string | undefined;
  resolveHtmlHref: (env: any, fname: string) => string | undefined;
  resolveDocType?: (env: any, fname: string) => string | undefined;
  /** false = invalid header on a valid file (renders the invalid header anchor); else unchanged */
  resolveMkdnHeader?: (env: any, fname: string, header: string) => boolean | undefined;
  // metadata functions
  addLink?: (env: any, linktype: string, fname: string, header?: string) => void;
  // render opts
  baseUrl: string;
  cssNames: OptCssNames;
  // wiki kind options
  links: OptLink;
}

/** the options the `wikiembeds` sub-plugin takes */
export interface WikiEmbedsOptions extends MarkdownIt.Options {
  prepFile?: (env: any) => void;
  // render functions    // function declaration expectations below...
  resolveHtmlText: (env: any, fname: string) => string | undefined;
  resolveHtmlHref: (env: any, fname: string) => string | undefined;
  resolveDocType?: (env: any, fname: string) => string | undefined;
  /** false = invalid header on a valid file (renders the invalid header anchor); else unchanged */
  resolveMkdnHeader?: (env: any, fname: string, header: string) => boolean | undefined;
  resolveEmbedContent: (env: any, fname: string, hText?: string | undefined) => string | undefined;
  // metadata functions
  addEmbed?: (env: any, fname: string, header?: string) => void;
  // render opts
  baseUrl: string;
  cssNames: OptCssNames;
  // wiki kind options
  embeds: OptEmbed;
}
