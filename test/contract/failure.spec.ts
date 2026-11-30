import assert from 'node:assert/strict';
import type MarkdownIt from 'markdown-it';
import markdown from 'markdown-it';

import type { WikiRefsOptions } from '../../src';
import wikirefs_plugin from '../../src';
import type { DeepPartial } from '../types';


// error tier, thrown: the plugin catches nothing, so an error from a user resolver or hook
// leaves md.render with its original message

interface FailureCase {
  opts: DeepPartial<WikiRefsOptions>;  // plugin options with one throwing callback
  mkdn: string;                        // markdown input that reaches the callback
  message: string;                     // the callback's error message
}

const fail = (message: string) => (): never => { throw new Error(message); };

describe('contract; failure', () => {

  const testFailure = (params: FailureCase) => (): void => {
    const md: MarkdownIt = markdown().use(wikirefs_plugin, params.opts as WikiRefsOptions);
    assert.throws(() => md.render(params.mkdn), { name: 'Error', message: params.message });
  };

  context('resolvers', () => {

    it('resolveHtmlHref throws; the error propagates', testFailure({
      opts: { resolveHtmlHref: fail('href lookup failed') },
      mkdn: '[[fname-a]]\n',
      message: 'href lookup failed',
    }));

    it('resolveHtmlText throws; the error propagates', testFailure({
      opts: { resolveHtmlText: fail('text lookup failed') },
      mkdn: '[[fname-a]]\n',
      message: 'text lookup failed',
    }));

    it('resolveDocType throws; the error propagates', testFailure({
      opts: { resolveDocType: fail('doctype lookup failed') },
      mkdn: '[[fname-a]]\n',
      message: 'doctype lookup failed',
    }));

    it('resolveMkdnHeader throws; the error propagates', testFailure({
      opts: { resolveMkdnHeader: fail('header lookup failed') },
      mkdn: '[[fname-a#header]]\n',
      message: 'header lookup failed',
    }));

    it('resolveEmbedContent throws; the error propagates', testFailure({
      opts: { resolveEmbedContent: fail('content lookup failed') },
      mkdn: '![[fname-a]]\n',
      message: 'content lookup failed',
    }));

  });

  context('hooks', () => {

    it('prepFile throws; the error propagates', testFailure({
      opts: { prepFile: fail('prep failed') },
      mkdn: '[[fname-a]]\n',
      message: 'prep failed',
    }));

    it('addAttr throws; the error propagates', testFailure({
      opts: { addAttr: fail('attr index failed') },
      mkdn: ':attrtype::[[fname-a]]\n',
      message: 'attr index failed',
    }));

    it('addLink throws; the error propagates', testFailure({
      opts: { addLink: fail('link index failed') },
      mkdn: '[[fname-a]]\n',
      message: 'link index failed',
    }));

    it('addEmbed throws; the error propagates', testFailure({
      opts: { addEmbed: fail('embed index failed') },
      mkdn: '![[fname-a]]\n',
      message: 'embed index failed',
    }));

  });

});
