import { MessageTemplate, PluralForms } from "./format.js";
//#region src/core/catalog.d.ts
/** A full catalog: every key with its template. */
export type Catalog = {
  readonly [key: string]: MessageTemplate;
};
/**
 * Whether a translation must keep each default's kind. `strict` (the default): a plain string
 * replaces a plain string, plural forms replace plural forms, so a component may read a plain key
 * straight off the catalog. `any`: either kind replaces either, for a namespace read only through a
 * translator's `t` (which renders both).
 */
export declare const TEMPLATE_KINDS: readonly ["strict", "any"];
/** One of {@link TEMPLATE_KINDS}: `strict` keeps each default's kind, `any` lets either kind replace either. */
export type TemplateKinds = (typeof TEMPLATE_KINDS)[number];
/** A kit's message namespace: its id (the key hosts translate it under) and its English defaults. */
export interface MessageNamespace<C extends Catalog> {
  readonly id: string;
  readonly defaults: C;
  readonly kinds: TemplateKinds;
  /** Translations the kit ships, by locale tag; a host's bundles for the same tag win over them. */
  readonly translations: {
    readonly [locale: string]: Partial<C>;
  };
}
/** Options for `defineMessages`: the namespace's template-kind rule and the translations the kit ships. */
export interface DefineMessagesOptions<C extends Catalog> {
  /** Whether translations must keep each default's kind (`strict`) or may use either (`any`). */
  readonly kinds?: TemplateKinds;
  /** Translations the kit ships (`{ de: {...} }`); applied before a host's bundles for the same locale. */
  readonly translations?: {
    readonly [locale: string]: Partial<C>;
  };
}
/** The catalog type of a namespace value: `Partial<CatalogOf<typeof NS>>` is a translation of it. */
export type CatalogOf<N> = N extends MessageNamespace<infer C> ? C : never;
/** The keys of a namespace's catalog. */
export type MessageKey<C extends Catalog> = keyof C & string;
/** Translations for any number of namespaces, keyed by namespace id; each a partial catalog. */
export type MessageOverrides = {
  readonly [namespace: string]: {
    readonly [key: string]: MessageTemplate | undefined;
  } | undefined;
};
/** One locale's translations. `locale` is a BCP 47 tag (`de`, `de-AT`, `pt-BR`). */
export interface MessageBundle {
  readonly locale: string;
  readonly messages: MessageOverrides;
}
/** The locale used when nothing names one; the defaults are written in it. */
export declare const DEFAULT_LOCALE = "en";
/**
 * A catalog's declared shape with its literal types widened: a plain key takes any string, a plural
 * key any plural forms (English writes `one`/`other`; Polish adds `few` and `many`).
 */
export type CatalogShape<C extends Catalog> = { readonly [K in keyof C]: C[K] extends string ? string : C[K] extends PluralForms ? PluralForms : MessageTemplate; };
/**
 * Declare a kit's namespace. The defaults' shape is the namespace's type: every key a component
 * may ask for, and whether it is a plain string or plural forms.
 */
export declare function defineMessages<C extends Catalog>(id: string, defaults: C & CatalogShape<C>, options?: DefineMessagesOptions<NoInfer<CatalogShape<C>>>): MessageNamespace<CatalogShape<C>>;
/** Type-checked translations for one namespace, ready to merge into a bundle or an override layer. */
export declare function messagesFor<C extends Catalog>(namespace: MessageNamespace<C>, messages: NoInfer<Partial<C>>): MessageOverrides;
/** One locale's bundle from any number of `messagesFor` results (later namespaces' keys win). */
export declare function createBundle(locale: string, ...parts: readonly MessageOverrides[]): MessageBundle;
/** Merge override layers key by key, later wins; an explicit `undefined` keeps the earlier value. */
export declare function mergeOverrides(...layers: readonly (MessageOverrides | undefined)[]): MessageOverrides;
/**
 * A locale tag and its less specific parents, most specific first: `de-AT` → `de-AT`, `de`;
 * `zh-Hant-TW` → `zh-Hant-TW`, `zh-Hant`, `zh`. Underscores are read as hyphens. Empty gives none.
 */
export declare function localeChain(locale: string): readonly string[];
/** The bundles that apply to `locale`, least specific first, so a more specific bundle wins when merged. */
export declare function bundlesFor(locale: string, bundles: readonly MessageBundle[]): readonly MessageBundle[];
/**
 * The first available locale that matches a requested one (exact tag, then a parent of it, then a
 * child sharing its language), trying requests in order; `fallback` when none matches. For picking
 * a locale from `navigator.languages` or an `Accept-Language` list.
 */
export declare function negotiateLocale(requested: readonly string[], available: readonly string[], fallback?: string): string;
/** What `resolveCatalog` and `createTranslator` apply on top of a namespace's defaults. */
export interface ResolveOptions {
  /**
   * The locale to pick bundles for.
   * @default "en"
   */
  readonly locale?: string;
  /** Locale bundles from the host, any locales; only those on the locale's fallback chain apply. */
  readonly bundles?: readonly MessageBundle[];
  /** Override layers, outermost first. */
  readonly overrides?: readonly (MessageOverrides | undefined)[];
}
/** The namespace's catalog for a locale: defaults, then the kit's own translations and the host's bundles for that locale (host wins), then overrides. */
export declare function resolveCatalog<C extends Catalog>(namespace: MessageNamespace<C>, { locale, bundles, overrides }?: ResolveOptions): C;
//#endregion