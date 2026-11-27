//#region src/core/language.d.ts
/** Languages the kit highlights. */
export declare const CODE_LANGUAGES: readonly ["typescript", "javascript", "json", "css", "html", "markdown", "python", "sql", "go", "rust", "bash", "yaml", "plaintext"];
/** Id of a language the kit highlights, one of `CODE_LANGUAGES`. */
export type CodeLanguage = (typeof CODE_LANGUAGES)[number];
/** Picker labels and the names / extensions that resolve to each language. */
export declare const LANGUAGE_INFO: { readonly [L in CodeLanguage]: {
  readonly label: string;
  readonly aliases: readonly string[];
  readonly extensions: readonly string[];
}; };
/** Whether `value` is one of the kit's language ids. */
export declare function isCodeLanguage(value: string): value is CodeLanguage;
/** The language a fence name (```ts) or id names, case-insensitive; `plaintext` when unknown. */
export declare function languageFromName(name: string | null | undefined): CodeLanguage;
/** The language of a file by its extension (`src/app.tsx` → typescript); `plaintext` when unknown. */
export declare function languageFromFilename(filename: string): CodeLanguage;
//#endregion