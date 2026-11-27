//#region src/dom/focus-visible.d.ts
/**
 * Whether `element` matches `:focus-visible` as the focus-opened popups (tooltip, preview card) read it: a pointer press that focuses the
 * trigger must not open a tooltip, a keyboard arrival must. jsdom matches `:focus-visible` only without `:focus`
 * and a browser too old for the selector throws; both count as visible, so a test environment behaves like the
 * keyboard case. No element counts as visible too.
 */
export declare function matchesFocusVisible(element: Element | null): boolean;
//#endregion