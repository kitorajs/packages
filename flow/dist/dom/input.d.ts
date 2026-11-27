import { XY } from "../core/model.js";
//#region src/dom/input.d.ts
/** A client point relative to an element's top-left. */
export declare function localPoint(el: Element | null, e: {
  readonly clientX: number;
  readonly clientY: number;
}): XY;
//#endregion