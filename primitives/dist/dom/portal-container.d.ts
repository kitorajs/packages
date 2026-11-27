//#region src/dom/portal-container.d.ts
/** A portal target: an element (any document's) or a shadow root. */
export type PortalContainer = HTMLElement | ShadowRoot;
/** What a host may pass: a container, a function that returns one (called when the portal mounts), or nothing for `document.body`. */
export type PortalContainerOption = PortalContainer | null | (() => PortalContainer | null) | undefined;
/** Marks an element that hosts the portals of a scope (`PortalHost`): a portal node appended into it takes no layout box of its own. */
export declare const PORTAL_HOST_ATTRIBUTE = "data-kitora-portal-host";
/** The node a portal appends into, or null on the server (no document). */
export declare function resolvePortalContainer(option: PortalContainerOption, doc?: Document): PortalContainer | null;
/** True for an element that hosts the portals of a scope. */
export declare function isPortalHost(target: PortalContainer): boolean;
/**
 * The host of the nearest scope that contains `element`: the host is the last child of the element its `PortalHost` was rendered in, so
 * the walk looks at the last child of each ancestor. Null when no scope contains it.
 */
export declare function portalHostOf(element: Element | null | undefined): HTMLElement | null;
/** Where a portal went and why: the portal's own `container` ("own"), a scope's ("scope"), or the document body ("body"). */
export interface PortalPlacement {
  readonly target: PortalContainer;
  readonly from: "own" | "scope" | "body";
}
/** What `resolvePortalPlacement` chooses from: the portal's own container and the one its nearest scope names. */
export interface PortalPlacementOptions {
  /** The container the portal's own props name. */
  readonly own?: PortalContainerOption;
  /** What the nearest scope names: `undefined` outside any scope (portals go to the body); `null` while the scope's element is not there yet. */
  readonly inherited?: PortalContainerOption;
  /** The portal's content belongs to this element (an anchored toast's anchor): the scope that contains it takes precedence over `inherited`. */
  readonly near?: Element | null | undefined;
  readonly doc?: Document;
}
/**
 * Where a portal goes. Precedence: the container the portal's own props name, then the scope that contains `near`, then the nearest
 * scope's (`PortalContainerProvider`), then `document.body`. A scope whose container does not exist yet holds its portals back: the
 * result is null until it does, so a popup that opens in the first render does not mount in the body and then jump into the scope.
 */
export declare function resolvePortalPlacement(options: PortalPlacementOptions): PortalPlacement | null;
/** {@link resolvePortalPlacement}'s target only. */
export declare function resolvePortalTarget(own: PortalContainerOption, inherited: PortalContainerOption, doc?: Document): PortalContainer | null;
//#endregion