import { PartProps } from "../componentProps.js";
import "./root.js";
import * as React from "react";
//#region src/react/popup/viewport.d.ts
/** What every family's Viewport reports; `instant` is the family's own set (`delay`, `dismiss`, `focus`, `click`, `group`, `trigger-change`). */
export interface PopupViewportState {
  /** Where the popup was activated from: `"right down"`, `"left "`, ` up`, …; undefined until the popup moved between triggers. */
  activationDirection: string | undefined;
  /** The viewport is animating between the old and the new content. */
  transitioning: boolean;
  /** Present when animations should be instant. */
  instant: string | undefined;
}
export interface PopupViewportProps extends PartProps<"div", PopupViewportState> {
  /** The content to render inside the transition container. */
  children?: React.ReactNode;
}
//#endregion