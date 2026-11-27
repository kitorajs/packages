import { DesignLanguage, LanguageChoice, LanguageLoaderEntry, LanguageProblem, LanguageRegistry } from "./language.js";
//#region src/core/languages.d.ts
/**
 * Kitora's own look, read off the primitives' Tailwind classes (`packages/ui/src/button.tsx` etc.):
 * every value here equals the fallback the component uses when no language is applied, which is what
 * keeps the default pixel-identical. Change one only together with the component's fallback.
 */
export declare const KITORA_LANGUAGE: DesignLanguage;
/**
 * The built-ins after Kitora, each with a loader that imports its module on demand (a chunk of its own in an app's
 * build). The ids and labels are here so a picker lists them before their data has loaded; a test keeps them equal to
 * the data's.
 */
export declare const BUILTIN_LANGUAGE_LOADERS: readonly LanguageLoaderEntry[];
/**
 * Every built-in's id and label, default first: what a picker lists and what a saved language may not reuse, without any
 * data. A literal, not derived from the loaders: a bundler cannot prove a `.map()` pure, so deriving it would keep the
 * loaders (and their chunks) in every app that imports this module. A test keeps it equal to the data.
 */
export declare const BUILTIN_LANGUAGE_CHOICES: readonly LanguageChoice[];
/**
 * A fresh registry offering the built-ins (Kitora the default): Kitora's data is in it, the six others register
 * through their loaders and load on `registry.load(id)` (a provider calls it when one is chosen). Register an app's own
 * on it. For a registry with every built-in's data up front: `createLanguageRegistry(BUILTIN_LANGUAGES)`.
 */
export declare function builtinLanguageRegistry(): LanguageRegistry;
/** What {@link tryCompleteLanguage} makes of a value: a complete language, or every problem left after filling. */
export type CompletedLanguage = {
  readonly ok: true;
  readonly language: DesignLanguage;
} | {
  readonly ok: false;
  readonly problems: readonly LanguageProblem[];
};
/**
 * A language saved before a slot (or a slot field) existed, made whole: every missing slot and every
 * missing slot field comes from `base` (default Kitora, so a missing field looks as Kitora's does),
 * as does a size missing from a per-size field (a switch saved before the `lg` size gets the base's `lg`;
 * each size is checked on its own, so the base's size fits whatever the language's other sizes are),
 * and the result is validated strictly, so a field that is present but wrong still fails. For languages
 * from outside the type system (a saved or imported theme, an older release): the adapter and the React
 * scope use it, so a language written before this batch of slots renders instead of crashing. The
 * registry stays strict (`register` rejects an incomplete language); complete first when you want it kept.
 */
export declare function tryCompleteLanguage(input: unknown, base?: DesignLanguage): CompletedLanguage;
/** {@link tryCompleteLanguage}, throwing every problem (as `register` does) when the language cannot be made valid. */
export declare function completeLanguage(input: unknown, base?: DesignLanguage): DesignLanguage;
//#endregion