import { FocusTarget } from "./dom.js";
//#region src/roving/group.d.ts
/** Marks a focus group; `open` while focus is inside. */
export declare const FOCUS_GROUP_ATTR = "data-kb-group";
/**
 * Natively tabbable elements plus explicit `tabindex >= 0`. The dom layer keeps
 * its own copy for regions; this entry imports nothing from the kit.
 */
export declare const TABBABLE_SELECTOR: string;
/** `createFocusGroup` options. */
export interface FocusGroupOptions {
  readonly onEnter?: () => void;
  readonly onExit?: () => void;
}
/** A live focus group. */
export interface FocusGroup {
  isOpen(): boolean;
  /** Goes in: children rejoin the tab order and the first one takes focus. */
  enter(): void;
  /** Comes out: children leave the tab order; with `focus` (default) the group itself takes focus. */
  exit(options?: {
    readonly focus?: boolean;
  }): void;
  /** Re-hides children added while closed. */
  refresh(): void;
  destroy(): void;
}
/** Binds a focus group to `group`; see the file header. */
export declare function createFocusGroup(group: FocusTarget, options?: FocusGroupOptions): FocusGroup;
//#endregion