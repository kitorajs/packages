import { PortalContainer, PortalContainerOption } from "../dom/portal-container.js";
import { CSSProperties, ReactNode } from "react";
//#region src/react/portal-container.d.ts
/** What a scope puts on the portal node of a fixed popup that leaves it: `data-*`, `aria-*`, `id`, `role`, `class` and `style`, as strings. */
export type PortalScopeAttributes = Readonly<Record<string, string>>;
export interface PortalContainerProviderProps {
  /**
   * Where the portals below go (anchored and fixed alike): an element (any document's), a shadow root, or a function that returns one.
   * `undefined` names nothing, and the provider above (or the body) still decides; `null` makes the portals below wait until it is an element,
   * so hold the element in state (a callback ref), not in a ref, and a popup open on the first render mounts once, in the container. Pass
   * `() => document.body` to send a nested subtree back to the body.
   */
  readonly container?: PortalContainerOption;
  /** Put on the portal node of a fixed popup that leaves a scope (see the file header); merged with the scopes above. */
  readonly attributes?: PortalScopeAttributes | undefined;
  /** The subtree whose portals go to the container. */
  readonly children?: ReactNode;
}
/** Names the container every `Portal` below uses when its own `container` prop is not set. The nearest provider wins. */
export declare function PortalContainerProvider({ container, attributes, children }: PortalContainerProviderProps): ReactNode;
export declare namespace PortalContainerProvider {
  var displayName: string;
}
/** The nearest provider's container option for anchored popups, or `undefined` outside any provider (portals then go to the body). */
export declare function usePortalContainer(): PortalContainerOption;
export interface PortalHostProps {
  /** The subtree whose anchored popups render into the host. */
  readonly children?: ReactNode;
  /** What a fixed popup that leaves this scope wears on its portal node: its `data-language`, `data-theme-scope`, a `dark` class. */
  readonly attributes?: PortalScopeAttributes | undefined;
}
/**
 * Gives its subtree its own place for popups: renders `children` and, after them, an empty host element that every anchored portal below
 * goes to. The host is `display: contents` (and so is the portal node in it): no box, no grid or flex item, no clipping, no containing
 * block, no stacking context, so a popup inside it is laid out and stacked as it would be in the body, only inside the subtree's own
 * CSS variables. It is the last child of the element it is rendered in, which a `:last-child` rule or `space-y-*` utility on that element
 * sees; use `gap` there. Fixed popups (dialogs, sheets, drawers) are not moved into it, see the file header.
 */
export declare function PortalHost({ children, attributes }: PortalHostProps): ReactNode;
export declare namespace PortalHost {
  var displayName: string;
}
/** What `usePortalTarget` takes: a container of the caller's own, whether the content is fixed, and the element it belongs to. */
export interface PortalTargetOptions {
  /** A container the caller names itself: it wins. */
  readonly container?: PortalContainerOption;
  /** The content is pinned to the viewport (`position: fixed`): it goes where a fixed popup goes, never into a scope's host. */
  readonly fixed?: boolean;
  /** The content belongs to this element: the scope that contains it comes first. */
  readonly near?: Element | null;
}
/** The scope's attributes as React props: `class` becomes `className`, a `style` string an object (`color-scheme: dark` becomes `{ colorScheme: "dark" }`). */
export declare function portalAttributeProps(attributes: PortalScopeAttributes | undefined): {
  className?: string;
  style?: CSSProperties;
  [attribute: string]: unknown;
};
/** Where content outside a `Portal` goes: the container node and the scope attributes to put on it. */
export interface PortalTarget {
  /** The node to `createPortal` into (or append to), or null while there is none (the server, a scope that is not mounted yet). */
  readonly container: PortalContainer | null;
  /** What to put on the node the content lives in (merged over the content's own): the scope's attributes when the content leaves a scope. */
  readonly attributes: PortalScopeAttributes | undefined;
  /** `attributes` as React props (`className`, a `style` object): spread them on the element the content lives in, merged with its own. */
  readonly props: ReturnType<typeof portalAttributeProps>;
}
/**
 * For code that portals by itself (`createPortal`) instead of through `Portal`: where its content should go under the same rules, and what
 * the scope wants on it. Resolved at render, so it follows the scope's element as soon as there is one.
 */
export declare function usePortalTarget(options?: PortalTargetOptions): PortalTarget;
//#endregion