import { DesignLanguage, LanguageChoice, LanguageProblem, LanguageRegistry } from "../core/language.js";
import { ThemeStorage } from "../dom/index.js";
import { ReactNode } from "react";
//#region src/react/saved-languages.d.ts
/** Storage suffix the saved languages persist under (after the store's `storageKey`). */
export declare const SAVED_LANGUAGES_SUFFIX = ":custom-languages";
/** What came back from storage: the languages that are valid (completed where older), and a message per entry dropped. */
export interface ParsedSavedLanguages {
  readonly languages: readonly DesignLanguage[];
  readonly problems: readonly string[];
}
/**
 * Reads saved languages from their JSON. Each entry is completed from Kitora (a language saved before a slot existed
 * renders) and validated; an entry that cannot be made valid, or whose id belongs to a built-in or to an earlier entry, is
 * left out with a message. Pure: no storage, no React. `builtIns` needs only ids and labels (languages or choices).
 */
export declare function parseSavedLanguages(json: string | null, builtIns?: readonly LanguageChoice[]): ParsedSavedLanguages;
/**
 * The problems with saving `language` beside `builtIns` and the other saved languages: its own validation, a built-in's id,
 * and a name another saved language already has (the menus would show two the same). Empty when it can be saved.
 */
export declare function savedLanguageProblems(language: DesignLanguage, builtIns?: readonly LanguageChoice[], saved?: readonly DesignLanguage[]): readonly LanguageProblem[];
/** A store of the user's own design languages, kept beside the built-ins. */
export interface SavedLanguages {
  /** The saved languages, in the order they were first saved. */
  readonly saved: readonly DesignLanguage[];
  /** The built-ins and the saved languages, for a ThemeProvider or LanguageProvider (`languages`). A new registry after every change. */
  readonly registry: LanguageRegistry;
  /** A message per stored entry that could not be read back (it is dropped on the next save). */
  readonly problems: readonly string[];
  /** Saves a language, replacing a saved one with the same id; returns the problems instead when it cannot be saved. */
  readonly save: (language: DesignLanguage) => readonly LanguageProblem[];
  /** Removes a saved language. */
  readonly remove: (id: string) => void;
}
/** Options for {@link useSavedLanguages}. */
export interface SavedLanguagesOptions {
  /** Where the list persists; default `localStorage` (tolerant of private windows and SSR). */
  readonly storage?: ThemeStorage;
  /** Prefix of the storage key; the list is stored at `storageKey + SAVED_LANGUAGES_SUFFIX`. */
  readonly storageKey?: string;
  /**
   * The built-ins offered beside the saved languages (and whose ids a saved one may not take), with their data; default
   * the built-ins as `builtinLanguageRegistry()` offers them (Kitora loaded, the others loaded when picked).
   */
  readonly builtIns?: readonly DesignLanguage[];
}
/** The saved-languages store: read after hydration (so server and first client render agree), written on every change. */
export declare function useSavedLanguages({ storage, storageKey, builtIns }?: SavedLanguagesOptions): SavedLanguages;
/** Shares one saved-languages store below it (so a customizer in a header edits what the page's provider offers). */
export declare function SavedLanguagesProvider({ value, children }: {
  /** The store to share, from {@link useSavedLanguages}. */
  readonly value: SavedLanguages;
  /** The tree that reads the store. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The nearest saved-languages store, or null. */
export declare function useOptionalSavedLanguages(): SavedLanguages | null;
//#endregion