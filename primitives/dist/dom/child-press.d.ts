//#region src/dom/child-press.d.ts
/** Marks an app's own element whose presses are its own: a press inside it never reaches the row or card's action. */
export declare const PRESS_OWN_ATTRIBUTE = "data-press-own";
/** Marks an element whose presses are the row's, even when it looks interactive (it carries a role or is a label). */
export declare const PRESS_THROUGH_ATTRIBUTE = "data-press-through";
/** The elements whose presses are their own inside a pressable row or card. */
export declare const CHILD_PRESS_SELECTOR: string;
/** What `isChildPress` reads from an event: a React synthetic event or a DOM event both fit. */
export interface ChildPressEvent {
  readonly target: EventTarget | null;
  readonly currentTarget: EventTarget | null;
  readonly type?: string;
}
/**
 * Whether a press (click, double click, pointer down, or a key on a focused element) belongs to a child of the
 * pressable host it reached (`event.currentTarget`), not to the host: see the file header. A row or card's own
 * press handler returns early when it is true.
 */
export declare function isChildPress(event: ChildPressEvent): boolean;
//#endregion