import { Side } from "../core/vocabulary.js";
import { DockAction, DockLayout, DropTarget } from "../core/types.js";
//#region src/react/messages.d.ts
/** The dock's announcement texts (DK102), one function per message; replace any through `<Dock messages>`. */
export interface DockMessages {
  /** A panel moved; `where` is one of the place phrases below. */
  moved(title: string, where: string): string;
  closed(title: string): string;
  /** A whole group moved. */
  groupMoved(where: string): string;
  maximized(title: string): string;
  restored(): string;
  floated(title: string): string;
  poppedOut(title: string): string;
  /** A popout was blocked by the browser, so the panel floats in the page instead (DK67). */
  popoutBlocked(title: string): string;
  dockedBack(title: string): string;
  /** Keyboard docking (DK104). */
  grabbed(title: string): string;
  /** The keyboard docking cursor moved onto a place. */
  over(where: string): string;
  /** The cursor is on a place the panel cannot go. */
  cannotDrop(where: string): string;
  cancelled(title: string): string;
  /** Place phrases. */
  inGroup(n: number): string;
  besideGroup(n: number, side: Side): string;
  dockEdge(side: Side): string;
  inBorder(side: Side): string;
  inFloat(): string;
  inPopout(): string;
}
/** The English announcement texts. */
export declare const DEFAULT_DOCK_MESSAGES: DockMessages;
/** The place phrase for a target, read against `layout` (the layout the target was aimed at). */
export declare function wherePhrase(layout: DockLayout, to: DropTarget, m: DockMessages): string;
/** The announcement for an applied action, or null when it is not a structural change. */
export declare function describeAction(action: DockAction, before: DockLayout, after: DockLayout, m?: DockMessages): string | null;
//#endregion