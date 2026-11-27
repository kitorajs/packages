import { MessageParams } from "./format.js";
import { Catalog, MessageKey, MessageNamespace, ResolveOptions } from "./catalog.js";
//#region src/core/translator.d.ts
/** One namespace's resolved catalog in one locale, with `t` to turn a key into text. */
export interface Translator<C extends Catalog> {
  /** The BCP 47 locale the plural rules follow. */
  readonly locale: string;
  /** The resolved catalog (defaults with translations and overrides applied). */
  readonly catalog: C;
  /** The text for `key`, placeholders filled and the plural form picked by `params.n`. */
  t(key: MessageKey<C>, params?: MessageParams): string;
}
/** Build a translator from an already resolved catalog. Plural rules are built once, on first use. */
export declare function translatorFor<C extends Catalog>(catalog: C, locale?: string): Translator<C>;
/** Resolve a namespace for a locale (bundles, overrides) and wrap it in a translator. */
export declare function createTranslator<C extends Catalog>(namespace: MessageNamespace<C>, options?: ResolveOptions): Translator<C>;
//#endregion