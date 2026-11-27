//#region src/core/ids.d.ts
/** Mints `<prefix><n>` with `n` counting from 1. One generator per scope (a stack, a provider), never a module-level one, so two scopes on a page cannot collide by accident of order and a test starts from 1 again. */
export declare function createIdGenerator(prefix?: string): () => string;
/**
 * Makes an id safe for `id`, `aria-labelledby` and a CSS selector. React's `useId` returns `:r1:` (18),
 * `«r1»` (19.1) or `_r_1_` (19.2); only the colons and guillemets are unsafe, so those go and every other
 * character stays. An id that becomes empty is returned as `"id"` so it is never the empty string.
 */
export declare function sanitizeId(raw: string): string;
/** The id of a part of a widget, derived from the widget's base id: `partId("dialog-1", "title")` is `dialog-1-title`. Deriving beats generating a second id, so a part's id is stable for as long as the base is. */
export declare function partId(baseId: string, part: string): string;
//#endregion