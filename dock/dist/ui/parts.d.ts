import { DockParts } from "../react/parts.js";
import "../react/index.js";
//#region src/ui/parts.d.ts
/** Puts the dock stylesheet into the document once; React dedupes it by `href`, on the server too. */
export declare function DockStyles(): import("react/jsx-runtime").JSX.Element;
/** The 12 px cross the styled tabs use as their close icon. */
export declare function CloseGlyph(): import("react/jsx-runtime").JSX.Element;
/** The styled parts set. */
export declare const DOCK_UI: DockParts;
//#endregion