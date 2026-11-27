import { OpenChangeReason } from "../../core/open-change.js";
import { MenubarOrientation } from "../../core/menubar.js";
import { RovingGroup } from "../rovingGroup.js";
import * as React from "react";
//#region src/react/menubar/context.d.ts
/** Inside a `Menubar`: its orientation, whether it is modal or disabled, whether a menu is open, and its roving group, for a menu trigger of your own. */
export interface MenubarContextValue {
  readonly orientation: MenubarOrientation;
  /** The page is blocked behind an open menu (except the bar itself). */
  readonly modal: boolean;
  /** The whole bar is disabled: no menu opens. */
  readonly disabled: boolean;
  /** Any menu of the bar is open (state: re-renders the triggers, which then open on hover). */
  readonly hasSubmenuOpen: boolean;
  /** The same, as of this moment: what an event handler asks, since state lags a commit behind. */
  readonly hasSubmenuOpenRef: React.RefObject<boolean>;
  /** The bar element: what the modal backdrop leaves clickable. */
  readonly contentElement: HTMLElement | null;
  /** The roving focus the triggers register with. */
  readonly roving: RovingGroup;
  /** The trigger before or after `trigger` along the bar, or null when there is no other enabled one. */
  readonly neighbour: (trigger: HTMLElement, step: -1 | 1) => HTMLElement | null;
  /** A menu of the bar (`member` identifies it) opened (`open`) or closed, and why. */
  readonly reportOpen: (member: object, open: boolean, reason: OpenChangeReason | null) => void;
  /** No menu of the bar is open any more, whatever the last reason said (a menu closed by the key that leaves it). */
  readonly endOpen: () => void;
  /** A menu of the bar opened: the others close (`sibling-open`). */
  readonly announceOpen: (opener: object) => void;
  /** Hear another menu of the bar opening; returns the function that stops listening. */
  readonly subscribe: (listener: (opener: object) => void) => () => void;
}
/** The enclosing menubar, or null outside one. */
export declare function useMenubarContext(): MenubarContextValue | null;
//#endregion