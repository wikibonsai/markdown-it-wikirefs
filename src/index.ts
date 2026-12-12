// import
import { defu } from 'defu';
import type MarkdownIt from 'markdown-it/lib';

import * as twine from '@wikibonsai/twine-utils';
import * as wikirefs from '@wikibonsai/wikirefs';

import type {
  WikiRefsOptions,
  WikiRefsOptionOverrides,
  WikiAttrsOptions,
  WikiLinksOptions,
  WikiEmbedsOptions,
} from './util/types';
import { prep_file } from './util/prep-file';
import { wikiattrs } from './lib/wikiattr';
import { wikilinks } from './lib/wikilink';
import { wikiembeds } from './lib/wikiembed';


// export

/** markdown-it plugin: parses wikiattrs, wikilinks, and wikiembeds into wiki html */
function wikirefs_plugin(md: MarkdownIt, opts?: WikiRefsOptionOverrides): void {
  // opts
  const defaults: WikiRefsOptions = {
    resolveHtmlText: (env: any, fname: string) => fname.replace(/-/g, ' '),
    resolveHtmlHref: (env: any, fname: string) => {
      const extname: string = wikirefs.isMedia(fname) ? fname.slice(fname.lastIndexOf('.')) : '';
      fname = fname.replace(extname, '');
      return '/' + twine.slugify(fname) + extname;
    },
    resolveEmbedContent: (env: any, fname: string, hText?: string | undefined) =>
        hText
      ? fname + ' content at ' + hText
      : fname + ' content',
    baseUrl: '',
    cssNames: {
      // wiki
      wiki: 'wiki',
      invalid: 'invalid',
      // kinds
      attr: 'attr',
      link: 'link',
      type: 'type',
      embed: 'embed',
      // types
      reftype: 'reftype__',
      doctype: 'doctype__',
      // attr
      attrbox: 'attrbox',
      attrItem: 'attr-item',
      // embed
      embedWrapper: 'embed-wrapper',
      embedTitle: 'embed-title',
      embedLink: 'embed-link',
      embedContent: 'embed-content',
      embedLinkIcon: 'embed-link-icon',
      linkIcon: 'link-icon',
      embedMedia: 'embed-media',
      embedAudio: 'embed-audio',
      embedImage: 'embed-image',
      embedPDF: 'embed-pdf',
      embedVideo: 'embed-video',
    },
    attrs: {
      enable: true,
      render: true,
      title: 'Attributes',
    },
    links: {
      enable: true,
    },
    embeds: {
      enable: true,
      title: 'Embed Content',
      errorContent: 'Error: Content not found for ',
    },
  };
  const fullOpts: WikiRefsOptions = defu(opts, defaults) as WikiRefsOptions;

  // by order of execution
  if (fullOpts.prepFile) {
    prep_file(md, fullOpts);
  }
  if (fullOpts.attrs && fullOpts.attrs.enable) {
    wikiattrs(md, fullOpts);
  }
  if (fullOpts.links && fullOpts.links.enable) {
    wikilinks(md, fullOpts);
  }
  if (fullOpts.embeds && fullOpts.embeds.enable) {
    wikiembeds(md, fullOpts);
  }
}

export type {
  WikiRefsOptions,
  WikiRefsOptionOverrides,
  WikiAttrsOptions,
  WikiLinksOptions,
  WikiEmbedsOptions,
};

export default wikirefs_plugin;
