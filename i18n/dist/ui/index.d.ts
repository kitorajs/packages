import { CatalogShape, MessageNamespace } from "../core/catalog.js";
import "../index.js";
import { CSSProperties, ReactNode } from "react";
import { DirectionTarget } from "@kitora/theme/react";
//#region src/ui/index.d.ts
/** The i18n kit's own strings. */
export declare const I18N_MESSAGES: MessageNamespace<CatalogShape<{
  /** Accessible name of `LocaleSelect` when the caller gives no `label`. */
  language: "Language";
  /** Accessible name of the search box in a long `LocaleSelect`'s popup. */
  searchLanguages: "Search languages";
  /** Placeholder of that search box. */
  searchLanguagesPlaceholder: "Search…";
  /** Shown in that popup while no language matches the search. */
  noLanguageMatches: "No language matches";
}>>;
export interface LocaleDirectionProps {
  /** Where `dir` lands, as on the theme kit's DirectionProvider (default `wrapper`). */
  readonly target?: DirectionTarget;
  /** Class on the wrapper element (when `target` draws one). */
  readonly className?: string;
  /** Inline style on the wrapper element (when `target` draws one). */
  readonly style?: CSSProperties;
  /** The subtree whose reading direction follows the locale. */
  readonly children?: ReactNode;
}
/** Reading direction from the current locale: `ar`, `he`, `fa`, `ur` … flip to rtl, everything else is ltr. */
export declare function LocaleDirection({ target, className, style, children }: LocaleDirectionProps): import("react/jsx-runtime").JSX.Element;
/**
 * A language's name: in `displayLocale` (default: the language itself, the way a picker should show
 * it), from `Intl.DisplayNames`; the tag itself when the platform has no name for it.
 */
export declare function localeName(locale: string, displayLocale?: string): string;
/** One language a `LocaleSelect` offers, with an optional label of your own. */
export interface LocaleOption {
  /** The BCP 47 locale tag (`de`, `pt-BR`). */
  readonly value: string;
  /** Shown text; default the language's own name (`Deutsch`, `العربية`). */
  readonly label?: string;
}
/** One language in the list a `LocaleSelect` draws, already labelled. */
export interface LocaleSelectOption {
  readonly value: string;
  readonly label: string;
  /** The label's own language (equal to `value`): put it on the option so screen readers pronounce it right. */
  readonly lang: string;
}
/**
 * What a custom locale control receives (see `LocaleSelectProps.renderSelect`). Shaped like
 * pickers' `RecurrenceFrequencySelectProps`, so one host adapter (e.g. on the collections
 * `Select`) can fill both slots.
 */
export interface LocaleSelectRenderProps {
  /** Put it on the control, so a host `<label htmlFor>` can name it. */
  readonly id: string;
  /** The chosen locale tag. */
  readonly value: string;
  /** Every language in display order, already labelled. */
  readonly options: readonly LocaleSelectOption[];
  /** Called when the user picks a language, with its locale tag. */
  readonly onChange: (locale: string) => void;
  /** Accessible name: the caller's `label`, else the catalog's `language`. */
  readonly label: string;
  /** Whether the control is disabled. */
  readonly disabled: boolean;
  /** The caller's `className` merged with `classNames.trigger` and the compact defaults. */
  readonly className: string;
}
export interface LocaleSelectProps {
  /** The languages to offer, in display order: plain tags (named in their own language) or {@link LocaleOption}s. */
  readonly options: readonly (string | LocaleOption)[];
  /** The chosen locale tag. */
  readonly value: string;
  /** Called when the user picks a language, with its locale tag. */
  readonly onValueChange: (locale: string) => void;
  /** Accessible name (default the catalog's `language`). */
  readonly label?: string;
  /** The control's id (default a generated one). */
  readonly id?: string;
  /**
   * Whether the picker is disabled.
   * @default false
   */
  readonly disabled?: boolean;
  /** Class on the control, merged with the compact defaults. */
  readonly className?: string;
  /**
   * `trigger` styles the control; `item` styles each built-in option (a custom `renderSelect` gets `trigger` merged into `className`).
   * @default {}
   */
  readonly classNames?: {
    readonly trigger?: string;
    readonly item?: string;
  };
  /** Draws the control instead of the built-in select. */
  readonly renderSelect?: (props: LocaleSelectRenderProps) => ReactNode;
}
/** Builds the labelled list a `LocaleSelect` draws: plain tags are named in their own language. */
export declare function localeSelectOptions(options: readonly (string | LocaleOption)[]): readonly LocaleSelectOption[];
/** A list longer than this gets a search box in its popup. */
export declare const LOCALE_SELECT_SEARCH_FROM = 10;
/** A compact language picker (`h-7`), searchable past {@link LOCALE_SELECT_SEARCH_FROM} languages. Controlled: put its value on an `I18nProvider`'s `locale`. */
export declare function LocaleSelect({ options, value, onValueChange, label, id: idProp, disabled, className, classNames, renderSelect }: LocaleSelectProps): import("react/jsx-runtime").JSX.Element;
//#endregion