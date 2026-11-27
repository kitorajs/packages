import { Catalog, MessageBundle, MessageNamespace, MessageOverrides } from "../core/catalog.js";
import { Translator } from "../core/translator.js";
import { ReactNode } from "react";
//#region src/react/index.d.ts
/** What every provider adds to the one above. */
export interface I18nFrame {
  /** The nearest provider's locale; null with no provider that set one. */
  readonly locale: string | null;
  /** Every bundle from the providers above, outermost first. */
  readonly bundles: readonly MessageBundle[];
  /** Every override layer from the providers above, outermost first. */
  readonly overrides: readonly MessageOverrides[];
}
export interface I18nProviderProps {
  /** BCP 47 locale for everything below (`de`, `ar-EG`); inherits the parent's, then `en`. */
  readonly locale?: string;
  /** Translations, any locales; only those on the locale's fallback chain apply. */
  readonly bundles?: readonly MessageBundle[];
  /** Single keys replaced whatever the locale (a product's wording), as `{ namespace: { key: text } }`. */
  readonly messages?: MessageOverrides;
  /**
   * Whether to also write `lang` on `<html>` while mounted, and restore it after.
   * @default false
   */
  readonly documentLang?: boolean;
  /** The subtree that reads this locale, bundles and overrides. */
  readonly children?: ReactNode;
}
/** Set the locale and add translations or overrides for every kit below. */
export declare function I18nProvider({ locale, bundles, messages, documentLang, children }: I18nProviderProps): import("react/jsx-runtime").JSX.Element;
/** The providers' accumulated frame, for a host bridging it into another system. */
export declare function useI18nFrame(): I18nFrame;
/** True when some `I18nProvider` is above; a kit with its own legacy catalog can then defer to it. */
export declare function useHasI18nProvider(): boolean;
/** The locale in effect (the nearest provider's, else `en`). */
export declare function useLocale(): string;
/**
 * A namespace's catalog here: defaults, the locale's bundles, the providers' overrides, then
 * `local` (a component's own props) on top. Stable while its inputs are, so it is safe in deps.
 */
export declare function useMessages<C extends Catalog>(namespace: MessageNamespace<C>, local?: NoInfer<Partial<C>>): C;
/** A translator for a namespace here (see {@link useMessages}): `t(key, params)` with plurals in the current locale. */
export declare function useTranslator<C extends Catalog>(namespace: MessageNamespace<C>, local?: NoInfer<Partial<C>>): Translator<C>;
//#endregion