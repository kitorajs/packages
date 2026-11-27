import { PortalContainerOption } from "../dom/portal-container.js";
import { ReactNode } from "react";
//#region src/react/portal.d.ts
/** Marks the node a portal creates, so an owner can find the portal of a popup (`closest`) and keep it out of `inert`. */
export declare const PORTAL_ATTRIBUTE = "data-kitora-portal";
/** Marks the inert element a bridged portal leaves where it sits in the React tree. */
export declare const PORTAL_MARKER_ATTRIBUTE = "data-kitora-portal-marker";
/** What a part's own props may put on the portal node: `data-*` hooks, `aria-*`, an `id`, a `className` (Base UI's portal renders a div that takes these). */
export type PortalAttributes = {
  /** An id for the portal node. */
  readonly id?: string;
  /** A class for the portal node. */
  readonly className?: string;
} & { readonly [name in `data-${string}` | `aria-${string}`]?: string | undefined; };
export interface PortalProps {
  /** The content to render into the portal node. */
  readonly children?: ReactNode;
  /** Where to render. Default the nearest `PortalContainerProvider`'s (a `LanguageScope`, a `PortalHost`), else `document.body`. */
  readonly container?: PortalContainerOption;
  /**
   * The content is pinned to the viewport (a dialog, a sheet, a drawer): it never goes into a scope's `PortalHost` (a transformed, scaled or clipped
   * scope would lay `position: fixed` out against itself, and `Drawer.Indent` does all three), it goes where it would without a scope and wears the
   * scope's attributes (its `data-language`, `data-theme-scope`, a `dark` class) so the scope's variables resolve the same. @default false
   */
  readonly fixed?: boolean;
  /** The content belongs to this element (an anchored toast's anchor): the scope that contains the element is used instead of the provider's. */
  readonly near?: Element | null | undefined;
  /** Bridge the tab order across the portal (non-modal popups). @default false */
  readonly preserveTabOrder?: boolean;
  /** Attributes written on the portal node (`data-slot`, a class): what a part's own `data-*` and `className` become. */
  readonly attributes?: Readonly<Record<string, string | undefined>>;
}
/** Renders `children` into a node appended to the container (the nearest scope's, else `document.body`); renders nothing on the server and the first client render. */
export declare function Portal({ children, container, fixed, near, preserveTabOrder, attributes: own }: PortalProps): ReactNode;
//#endregion