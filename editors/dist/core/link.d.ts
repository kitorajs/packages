//#region src/core/link.d.ts
/** Schemes a link may carry. Relative and fragment links have no scheme and are allowed separately. */
export declare const SAFE_LINK_SCHEMES: readonly ["http:", "https:", "mailto:", "tel:"];
/**
 * The href to store for what the user typed, or `null` when it must not become a link.
 * `""` (cleared) is also `null`, which callers read as "remove the link".
 */
export declare function safeHref(input: string): string | null;
/** Whether a stored href may be rendered as a clickable link (the read-side twin of {@link safeHref}). */
export declare function isSafeHref(href: string): boolean;
//#endregion