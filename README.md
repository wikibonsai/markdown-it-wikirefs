# markdown-it-wikirefs

[![A WikiBonsai Project](https://img.shields.io/badge/%F0%9F%8E%8B-A%20WikiBonsai%20Project-brightgreen)](https://github.com/wikibonsai/wikibonsai)
[![underhood: no magic](https://underhood-badge.netlify.app/badges/code-only.svg)](https://underhood-badge.netlify.app)
[![NPM package](https://img.shields.io/npm/v/@wikibonsai/markdown-it-wikirefs)](https://npmjs.org/package/@wikibonsai/markdown-it-wikirefs)

A markdown-it plugin to process [[[wikirefs]]](https://github.com/wikibonsai/wikirefs)

Note that this plugin only parses the input -- it is up to you to assign appropriate linking information and/or index relationships (between files).

🕸 Weave a semantic web in your [🎋 WikiBonsai](https://github.com/wikibonsai/wikibonsai) digital garden.

## Install

Install with [npm](https://docs.npmjs.com/cli/v9/commands/npm-install):

```
$ npm install @wikibonsai/markdown-it-wikirefs
```

## Use

```js
import markdownIt from 'markdown-it';
import wikirefs_plugin from '@wikibonsai/markdown-it-wikirefs';

const md = markdownIt();
const options = {
  resolveHtmlHref: (env: any, fname: string) => {
    const extname: string = wikirefs.isMedia(fname) ? fname.slice(fname.lastIndexOf('.')) : '';
    fname = fname.replace(extname, '');
    return '/' + fname.trim().toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '') + extname;
  },
  resolveHtmlText: (env: any, fname: string) => fname.replace(/-/g, ' '),
  resolveEmbedContent: (env: any, fname: string, hText?: string | undefined) => fname + ' content',
};
md.use(wikirefs_plugin, options);
md.render('[[wikilink]]');
```

markdown-it's `html` option decides what raw HTML in the markdown is. With the default `html: false`, raw HTML is text, so refs beside it or inside it render: a `[[ref]]` on the line below a lone `<tag>`, between `<div>` lines, or inside a tag's attribute. With `html: true`, markdown-it reads raw HTML as HTML, so a ref inside an HTML block or inside a tag does not render.

Require style imports work as well:

```js
const wikirefs_plugin = require('@wikibonsai/markdown-it-wikirefs');

// if you encounter issues, try:
const wikirefs_plugin = require('@wikibonsai/markdown-it-wikirefs').default;

```

## Syntax

For syntax specifications, see the [wikirefs-spec](https://github.com/wikibonsai/wikirefs/tree/main/spec) repo.

## System

The plugin registers one markdown-it rule set per construct. The option resolvers answer where a file lives and what to call it; the metadata hooks report each wikiref found. Wikiref syntax comes from [wikirefs](https://github.com/wikibonsai/wikirefs), slugs and escaping from [twine-utils](https://github.com/wikibonsai/twine-utils).

```mermaid
%% wb:diagram system
%% wb:unbound consumers
%% wb:role blue = stateless compute
%% wb:role amber = writes state
flowchart TB
    subgraph rules[" "]
        wikiattr["<b>wikiattr</b><br/>block rule and attrbox renderers<br/>owns: env.attrs<hr/><i>src/lib/wikiattr.ts</i>"]
        wikilink["<b>wikilink</b><br/>inline rule and anchor renderers<br/>owns: nothing<hr/><i>src/lib/wikilink.ts</i>"]
        wikiembed["<b>wikiembed</b><br/>inline rule, hoist rule, and embed renderers<br/>owns: nothing<hr/><i>src/lib/wikiembed.ts</i>"]
    end

    plugin["<b>plugin</b><br/>registers the rules the options enable<br/>owns: the option defaults<hr/><i>src/index.ts, src/util/types.ts, src/util/prep-file.ts</i>"]

    consumers["<b>consumers</b><br/>own the markdown-it instance and its env"]

    wikiattr -.->|"md and merged options in, registered rules out"| plugin
    wikilink -.->|"md and merged options in, registered rules out"| plugin
    wikiembed -.->|"md and merged options in, registered rules out"| plugin
    plugin -.->|"md and options in, registered rules out"| consumers
    rules -.->|"markdown and env in, html and metadata out"| consumers

    style rules stroke:#5a8fd6,stroke-width:2px,fill:none
    style wikiattr stroke:#c99a2e,stroke-width:2px,fill:none
    style consumers stroke-dasharray:6 4,fill:none
```

## Option recommendations

For render output:
- `resolveHtmlText`
- `resolveHtmlHref`
- `resolveEmbedContent`

For `wikiembeds` -- note:
- The file extension is used to identify how the embed should be formatted (audio, image, video, or markdown).
- Check for self-references and cycles when defining [`opts.resolveEmbedContent()`](#resolveembedcontent-env-any-fname-string-htext-string--undefined--string--undefined).

For metadata population:
- `addAttr`
- `addLink`
- `addEmbed`
- `prepFile` (useful for clearing a cache for the current markdown file per render)

## Options

### `addAttr: (env: any, attrtype: string, fname: string) => void`

### `addLink: (env: any, linktype: string, fname: string) => void`

### `addEmbed: (env: any, fname: string) => void`

### `attrs`

These are options wikiattrs-specific options. If `markdown-it-wikirefs` is being used in conjunction with `markdown-it-caml`, `attrs` options may be set in `markdown-it-caml` and will apply to `markdown-it-wikirefs` as well.

#### `attrs.enable`

A boolean property that toggles parsing and rendering wikiattrs on/off.

#### `attrs.render`

A boolean property that toggles rendering wikiattrs on/off. This is useful in the scenario where wikiattrs are used for metadata and not for display purposes; like a yaml-stand-in.

#### `attrs.title`

A string to be rendered in the wikiattrs' attrbox.

### `baseUrl`

A base url that is applied to all urls internally.

### `cssNames`

CSS classnames may be overridden here.

#### `cssNames.attr`

Classname for wikiattrs. Default is `attr`.

#### `cssNames.link`

Classname for wikilinks. Default is `link`.

#### `cssNames.type`

Classname for typed wikilinks. Default is `type`.

#### `cssNames.wiki`

Classname for valid wikirefs. Default is `wiki`.

#### `cssNames.invalid`

Classname for invalid wikirefs. Default is `invalid`.


#### `cssNames.reftype`

Classname for wikiref type. Default is `reftype__` and combined with the slugified form of the user-defined reftype.

#### `cssNames.doctype`

Classname for document type. Default is `doctype__` and combined with the slugified form of the user-defined doctype.

#### `cssNames.attrbox`

Classname for the wikiattr attrbox. Default is `attrbox`.

### `links`

These are options wikilinks-specific options.

#### `links.enable`

A boolean property that toggles parsing/rendering wikilinks on/off.

### `prepFile: (env: any) => void`

### `resolveDocType: (env: any, fname: string) => string | undefined`

A function which takes in markdown-it's `env` var and the `fname` extracted from a wikilink `[[fname]]`. It should return a string which is the name of the file's document type or `undefined` if no document type exists. (Relevant file data should be stored in `env`, but if not `fname` can be used to search for the file instead.)

### `resolveEmbedContent: (env: any, fname: string, hText?: string | undefined) => string | undefined`

A function which takes in markdown-it's `env` var, the filename (`fname`), and optionally the header text (`hText`) extracted from a wikiembed `![[fname#header-text]]`. For full-doc embeds (no header) `hText` is omitted or `undefined`. It should return the content of an embedded markdown file. Be sure to handle self references and cycles with care when re-using the markdown-it instance to re-render content (e.g. `md.render(content)`).

### `resolveHtmlHref: (env: any, fname: string) => string | undefined`

A function which takes in markdown-it's `env` var and the `fname` extracted from a wikilink `[[fname]]`. It should return the url of the wikilink-ed file or `undefined` if no such file exists. If no such file exists, the wikilink will render as disabled and marked as invalid. (Relevant file data should be stored in `env`, but if not `fname` can be used to search for the file instead.)

It is recommended to override the default, but there is a default which returns: `'/' + fname.trim().toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '')`.

### `resolveMkdnHeader?: (env: any, fname: string, header: string) => boolean | undefined`

Answers whether the target file actually contains the markdown heading a `[[fname#header]]` ref points at (match by slug, so `#header-text` and `#Header Text` both resolve). Return `false` for a **valid file, invalid header**: the ref renders as two anchors — a fragment-less valid file anchor plus an `<a class="wiki header invalid">` carrying the full `file#fragment` href (a consumer may intercept it for click-to-create). Return `true` or `undefined` (or omit the option) to render the single valid anchor unchanged — `undefined` means "no index to ask"; never guess invalid.

Default: unset (header existence is never checked).

### `resolveHtmlText: (env: any, fname: string) => string | undefined`

A function which takes in markdown-it's `env` var and the `fname` extracted from a wikilink `[[fname]]`. It should return a string representing the text to populate the a tag's innertext of the wikilink-ed file -- this is often its title -- or `undefined` if no such file exists. If no such file exists, the filename will be used to populate innertext instead. Be sure to apply any text formatting such as lower-casing here. (Relevant file data should be stored in `env`, but if not `fname` can be used to search for the file instead.)

It is recommended to override the default, but there is a default which returns: `fname.replace('-', ' ')`.
