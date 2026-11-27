import { OpenMethod } from "../core/open-change.js";
import { RefObject } from "react";
//#region src/react/focus-props.d.ts
/** What a focus function may answer. */
export type FocusChoice = boolean | HTMLElement | null | void;
export type InitialFocusProp = boolean | RefObject<HTMLElement | null> | ((openMethod: OpenMethod | "") => FocusChoice);
export type FinalFocusProp = boolean | RefObject<HTMLElement | null> | ((closeMethod: OpenMethod | "") => FocusChoice);
//#endregion