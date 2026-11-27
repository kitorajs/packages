import { FormBuilderApi, FormBuilderOptions } from "../react/context.js";
import "../react/index.js";
import { BuilderSlots } from "./slots.js";
import { ReactNode } from "react";
//#region src/ui/root.d.ts
export interface BuilderRootProps extends FormBuilderOptions {
  /** A builder from `useFormBuilder`, when the host needs its state outside (export button, save). */
  readonly builder?: FormBuilderApi;
  /**
   * Renderer slots (icons, the field card body, the empty canvas).
   * @default {}
   */
  readonly slots?: BuilderSlots;
  /**
   * Height of the whole builder; the default fills the parent.
   * @default "100%"
   */
  readonly height?: number | string;
  /** Extra classes on the root element. */
  readonly className?: string;
  /** The builder's parts (toolbar, workspace, dialog …). */
  readonly children: ReactNode;
}
/** State, slots, drag wiring and shortcuts around the parts. */
export declare function BuilderRoot({ builder, slots, height, className, children, ...options }: BuilderRootProps): import("react/jsx-runtime").JSX.Element;
/** The edit view in edit mode, the preview (default `BuilderPreview`) in preview mode. */
export declare function BuilderWorkspace({ children, preview, className }: {
  /** The edit view, shown in edit mode. */
  readonly children: ReactNode;
  /** What preview mode shows (`BuilderPreview` when omitted). */
  readonly preview?: ReactNode;
  /** Extra classes on the wrapper. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Starting pane fractions for three panes: palette, canvas, properties. */
export declare const DEFAULT_PANE_SIZES: readonly number[];
/** Pane limits for the three default panes (the side panes collapse). */
export declare const DEFAULT_PANES: readonly [{
  readonly minPx: 150;
  readonly maxPx: 320;
  readonly collapsible: true;
}, {
  readonly minPx: 280;
}, {
  readonly minPx: 240;
  readonly maxPx: 520;
  readonly collapsible: true;
}];
type PaneSpec = {
  readonly minPx?: number;
  readonly maxPx?: number;
  readonly collapsible?: boolean;
};
/** Resizable columns, one per child. Defaults fit palette | canvas | properties; pass `sizes`, `panes` and `labels` for any other set. */
export declare function BuilderPanes({ children, sizes, panes, labels, className }: {
  /** The panes, one column each. */
  readonly children: ReactNode;
  /** Starting size of each pane as a fraction; `DEFAULT_PANE_SIZES` for three panes, even otherwise. */
  readonly sizes?: readonly number[];
  /** Pixel limits and collapsibility per pane; `DEFAULT_PANES` for three panes. */
  readonly panes?: readonly PaneSpec[];
  /** Accessible name of each pane; Palette, Canvas and Properties for three panes. */
  readonly labels?: readonly string[];
  /** Extra classes on the split view. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};