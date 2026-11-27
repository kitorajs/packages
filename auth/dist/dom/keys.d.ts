//#region src/dom/keys.d.ts
/** The part of a keyboard or mouse event that reports modifier state (DOM and React events both fit). */
export interface ModifierSource {
  getModifierState(key: "CapsLock"): boolean;
}
/** Whether Caps Lock is on, as the event reports it. */
export declare function capsLockOn(event: ModifierSource): boolean;
//#endregion