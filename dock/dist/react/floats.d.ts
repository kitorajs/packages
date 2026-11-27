import { DockLayout, FloatState } from "../core/types.js";
import { ReactNode } from "react";
import { WindowChrome } from "@kitora/windows";
//#region src/react/floats.d.ts
/** Attribute on the float desktop (the layer over the dock that holds floating windows). */
export declare const FLOATS_ATTR = "data-dock-floats";
/** Attribute on a float's content root, valued with the float id. */
export declare const FLOAT_ATTR = "data-dock-float";
/** The window title of a float: its groups' active panels, or a fallback. */
export declare function floatTitle(layout: DockLayout, float: FloatState): string;
//#endregion