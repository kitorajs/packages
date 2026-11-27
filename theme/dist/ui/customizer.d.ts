import { DesignLanguage } from "../core/language.js";
import { ExportActions } from "../dom/index.js";
import { SavedLanguages } from "../react/saved-languages.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/customizer.d.ts
/** A fresh id from a name: `custom-` plus a slug, with a number added until it is not in `taken`. */
export declare function languageIdFrom(name: string, taken: readonly string[]): string;
/**
 * A small set of components under a language, so an edit shows at once. It renders under its own id (`<id>-preview`), so
 * editing the language in use never restyles the rest of the page before it is saved.
 */
export declare function LanguagePreview({ language, className }: {
  /** The language to preview, usually the one being edited. */
  readonly language: DesignLanguage;
  /** Classes for the preview's root. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface ThemeCustomizerProps {
  /** The saved-languages store; default the nearest SavedLanguagesProvider. */
  readonly store?: SavedLanguages;
  /** The language to start from; default the active one (or the first on offer). */
  readonly initialLanguage?: DesignLanguage;
  /** Where Copy CSS and Download JSON go; default the browser's clipboard and a download. */
  readonly exportActions?: ExportActions;
  /** Classes for the customizer's root. */
  readonly className?: string;
  /** Extra content under the actions (an app's own help, a link). */
  readonly footer?: ReactNode;
}
/** The design-language customizer (see the file header). */
export declare function ThemeCustomizer({ store: storeProp, initialLanguage, exportActions, className, footer }: ThemeCustomizerProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion