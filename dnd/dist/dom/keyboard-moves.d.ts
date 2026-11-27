import { DropPosition } from "../core/vocabulary.js";
import { DragEndEvent } from "../core/types.js";
import { DomDnd } from "./dom-dnd.js";
import { DndMenuMessages } from "./a11y.js";
//#region src/dom/keyboard-moves.d.ts
/** The kinds of move a menu offers. */
export declare const MOVE_CHOICES: readonly ["top", "up", "down", "bottom", "list"];
/** A kind of move the Move menu offers: one of `MOVE_CHOICES`. */
export type MoveChoiceKind = (typeof MOVE_CHOICES)[number];
/** One entry of the menu: its label and where it drops. */
export interface MoveChoice {
  readonly kind: MoveChoiceKind;
  /** Unique within one menu (a list choice carries its container id). */
  readonly key: string;
  readonly label: string;
  /** The target the drag is steered to, and the side of it. */
  readonly target: string;
  readonly position: DropPosition;
}
/**
 * The moves item `id` can make right now: up, down, to the top and bottom of
 * its own list (only those that change something), then the end of every
 * other list registered on `dnd` that is not disabled. Lists are found from
 * the registered item targets (their `container`) and container targets.
 * The item's own list is never offered as "Move to": its home is its item
 * target's list, else the list its draggable registered in (a kanban card that
 * is a draggable only, with the column as its one target, is home in that column).
 */
export declare function moveChoices<TData>(dnd: DomDnd<TData>, id: string, labels: DndMenuMessages): MoveChoice[];
/**
 * Runs `choice` for item `id` as a keyboard drag; resolves with the end event,
 * or null when the drag could not start (busy, disabled, unknown) or the
 * target is not measurable (it is cancelled then).
 */
export declare function runMoveChoice<TData>(dnd: DomDnd<TData>, id: string, choice: Pick<MoveChoice, "target" | "position">): Promise<DragEndEvent<TData> | null>;
//#endregion