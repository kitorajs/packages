//#region src/react/support.d.ts
/**
 * A platform probe (`supportsAnchorPositioning`, `supportsViewTransitions`, `hasMoveBefore`, …) read during render:
 * `false` on the server and while hydrating, the browser's answer after (and from the first render of a tree that is
 * not hydrating). A page that shows what the browser supports stays the same in its server HTML and its first client
 * render, then updates.
 */
export declare function useSupport(probe: () => boolean): boolean;
//#endregion