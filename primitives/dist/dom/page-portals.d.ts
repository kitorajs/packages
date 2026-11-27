//#region src/dom/page-portals.d.ts
/** The top-level body nodes at one moment. */
export type PagePortals = WeakSet<Element>;
/** Records the nodes that are the page right now. */
export declare function capturePagePortals(doc: Document): PagePortals;
/**
 * Is `node` under a top-level body node that was not there when `pages` was taken? Crosses shadow roots to their
 * hosts. A node outside the body, or with no snapshot, is not in a later portal.
 */
export declare function isInLaterPortal(node: Node, pages: PagePortals | null): boolean;
//#endregion