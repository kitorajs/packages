//#region src/dom/index.d.ts
/** The `lang` of an element, or of `<html>` by default; null when unset or with no document. */
export declare function readDocumentLocale(element?: Element | null): string | null;
/**
 * Set `lang` on an element (`<html>` by default) and return a function that restores the previous
 * value, for a provider that owns the page's language for its lifetime. A no-op with no document.
 */
export declare function applyDocumentLocale(locale: string, element?: Element | null): () => void;
/** The browser's preferred locales, most preferred first (`navigator.languages`); empty on a server. */
export declare function browserLocales(nav?: Pick<Navigator, "languages" | "language"> | null): readonly string[];
//#endregion