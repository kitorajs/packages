import { DomDnd } from "../dom/dom-dnd.js";
import { DndMenuMessages } from "../dom/a11y.js";
import { ReactNode } from "react";
//#region src/ui/move-menu.d.ts
/** Marks a move menu's button; its value is the item id (how focus finds it again after the move). */
export declare const MOVE_MENU_ATTR = "data-dnd-move-menu";
/** `MoveMenu` props. */
export interface MoveMenuProps<TData> {
  /** The draggable this menu moves. */
  readonly id: string;
  /** The item's name, for the button's accessible name ("Move Item 3"). */
  readonly label: string;
  /** Label overrides (localisation, D106); default the `dnd.*` catalog's menu labels. */
  readonly messages?: Partial<DndMenuMessages>;
  /** An explicit instance (a `createDndKit<T>()` provider's `useDnd()`); default the plain `DndProvider` above. */
  readonly dnd?: DomDnd<TData> | null;
  /** The button's tab stop, for a roving list that keeps one stop per list (`useRovingFocus`); default in the tab order. */
  readonly tabIndex?: number;
  /** Extra classes for the menu button. */
  readonly className?: string;
}
/** The "Move…" menu of one item; see the file header. */
export declare function MoveMenu<TData = unknown>(props: MoveMenuProps<TData>): ReactNode;
//#endregion