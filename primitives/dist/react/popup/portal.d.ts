import { PortalContainerOption } from "../../dom/portal-container.js";
import "./root.js";
import * as React from "react";
//#region src/react/popup/portal.d.ts
export interface PopupPortalProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "className" | "style"> {
  /** The positioner and popup to move. */
  children?: React.ReactNode;
  /** Render the popup into this element instead of `document.body`. */
  container?: PortalContainerOption | undefined;
  /** Keep the popup mounted (hidden) while closed. @default false */
  keepMounted?: boolean | undefined;
  /** A class for the node the portal creates. */
  className?: string | undefined;
  /** Keep the tab order natural across the portal. */
  preserveTabOrder?: boolean | undefined;
  [attribute: `data-${string}`]: string | undefined;
}
//#endregion