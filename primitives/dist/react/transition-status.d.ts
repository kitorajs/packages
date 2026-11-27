import { PanelTransition } from "../core/disclosure.js";
//#region src/react/transition-status.d.ts
/** `starting` on the first frame of an enter, `ending` while leaving, `undefined` in between. The one definition (core's, which a disclosure panel uses too). */
export type TransitionStatus = PanelTransition;
//#endregion