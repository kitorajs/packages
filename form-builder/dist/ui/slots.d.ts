import { FieldNode } from "@kitora/form/core";
import { ReactNode } from "react";
import { WidgetRegistry } from "@kitora/form/auto";
//#region src/ui/slots.d.ts
/** Renderer slots shared by every styled piece: the type icon, the field card body and the empty-canvas hint. */
export interface BuilderSlots {
  /** The icon for a palette / widget type (`$section`, `$step`, `$raw` for the layout and locked kinds). Return undefined to use ours. */
  readonly icon?: (type: string, className: string) => ReactNode;
  /** The body of a field card on the canvas; default the real widget (`FieldPreview`). */
  readonly fieldPreview?: (node: FieldNode, widgets: WidgetRegistry) => ReactNode;
  /** The empty canvas's hint. */
  readonly emptyCanvas?: ReactNode;
}
/** Sets the renderer slots for the pieces below. */
export declare function BuilderSlotsProvider({ slots, children }: {
  /** The slots to use; an omitted slot keeps our default. */
  readonly slots: BuilderSlots;
  /** The pieces that read the slots. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The renderer slots in effect. */
export declare function useBuilderSlots(): BuilderSlots;
//#endregion