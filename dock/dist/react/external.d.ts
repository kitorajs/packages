import { PanelInit } from "../core/types.js";
import { DragEvent } from "react";
//#region src/react/external.d.ts
/** The MIME type a dock panel payload travels under. */
export declare const DOCK_PANEL_MIME = "application/x-kitora-dock-panel";
/** Spread on any element to make it draggable into a dock as `panel`. */
export declare function dockDragSourceProps(panel: PanelInit): {
  readonly draggable: true;
  readonly onDragStart: (e: DragEvent) => void;
};
/** The panel payload of a native drop, when one is there and well-formed; null otherwise (never throws). */
export declare function readDockPanel(data: DataTransfer): PanelInit | null;
//#endregion