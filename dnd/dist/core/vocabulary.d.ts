//#region src/core/vocabulary.d.ts
/**
 * Where a drag is. `pending` = pressed but the activation constraint is not met
 * yet (a click is still possible); `dropping` = an async accept or an async
 * commit is in flight, so a second drag cannot start.
 */
export declare const DRAG_PHASES: readonly ["idle", "pending", "dragging", "dropping"];
/** Where a drag is: one of `DRAG_PHASES`. */
export type DragPhase = (typeof DRAG_PHASES)[number];
/**
 * The input driving a drag. The first three mirror `PointerEvent.pointerType`;
 * `keyboard` and `script` are the keyboard and scripted sensors; `native` is the
 * HTML5 bridge (OS files). Activation constraints are chosen per kind (D10).
 */
export declare const POINTER_KINDS: readonly ["mouse", "touch", "pen", "keyboard", "script", "native"];
/** The input driving a drag: one of `POINTER_KINDS`. */
export type PointerKind = (typeof POINTER_KINDS)[number];
/** Where a move lands relative to its target item. `inside` = combine / reparent (tree, D44). */
export declare const DROP_POSITIONS: readonly ["before", "after", "inside"];
/** Where a move lands relative to its target item: one of `DROP_POSITIONS`. */
export type DropPosition = (typeof DROP_POSITIONS)[number];
/** What a drop does, like the OS: Alt (or Ctrl) copies, Ctrl+Shift (or Cmd+Alt) links (D60). */
export declare const DROP_OPERATIONS: readonly ["move", "copy", "link"];
/** What a drop does: one of `DROP_OPERATIONS`. */
export type DropOperation = (typeof DROP_OPERATIONS)[number];
/**
 * Why a drag ended. Only `drop` can carry a `MoveOp`; every other reason sends
 * the source home (D61, D62).
 * - `drop`: released over an accepting target
 * - `escape`: the user cancelled (Escape, or a sensor's cancel gesture)
 * - `outside`: released over no target
 * - `invalid`: released over a target whose async accept said no (D57)
 * - `source-removed`: the dragged item was unregistered mid-drag (D97)
 * - `pointer-lost`: the sensor lost its pointer (`pointercancel`, lost capture, blur)
 * - `programmatic`: `engine.cancel()` from app code or a plugin
 */
export declare const END_REASONS: readonly ["drop", "escape", "outside", "invalid", "source-removed", "pointer-lost", "programmatic"];
/** Why a drag ended: one of `END_REASONS`. */
export type EndReason = (typeof END_REASONS)[number];
/** What the source shows while dragging; `clone` is the default. Read by the dom layer; the core only carries it. */
export declare const FEEDBACK_MODES: readonly ["move", "clone", "none"];
/** What the source shows while dragging: one of `FEEDBACK_MODES`. */
export type FeedbackMode = (typeof FEEDBACK_MODES)[number];
/**
 * Keyboard and screen-reader drag models; grab-arrow is the
 * default. `none` turns keyboard dragging off for one surface (its keys belong
 * to something else, such as Space selecting in a media grid): no pick-up, no
 * instructions, no drag role description; pointer drags are unchanged.
 */
export declare const A11Y_POLICIES: readonly ["grab-arrow", "menu", "clipboard", "none"];
/** A keyboard and screen-reader drag model: one of `A11Y_POLICIES`. */
export type A11yPolicy = (typeof A11Y_POLICIES)[number];
/**
 * How a sortable target reacts to a drop (D36). `shift`: the moved item is
 * inserted before / after the target and the rest shift. `swap`: the moved item
 * and the target exchange places, nothing else moves.
 */
export declare const SORT_STRATEGIES: readonly ["shift", "swap"];
/** How a sortable target reacts to a drop: one of `SORT_STRATEGIES`. */
export type SortStrategy = (typeof SORT_STRATEGIES)[number];
/**
 * What a drop target is. `item`: a sortable item (its rect decides before /
 * after / inside); `container`: a list, column or zone (the move lands at its
 * end, `MoveOp.to.target` is null).
 */
export declare const TARGET_KINDS: readonly ["item", "container"];
/** What a drop target is: one of `TARGET_KINDS`. */
export type TargetKind = (typeof TARGET_KINDS)[number];
/** The axis of a list, and of the axis-lock modifier (D79). */
export declare const AXES: readonly ["x", "y"];
/** A list's axis: `x` or `y`. */
export type Axis = (typeof AXES)[number];
/** Rect edges, for the closest-edge hitbox (D55). */
export declare const EDGES: readonly ["top", "right", "bottom", "left"];
/** A rect edge: one of `EDGES`. */
export type Edge = (typeof EDGES)[number];
/** Text direction of a horizontal list; `rtl` mirrors before / after (D48). */
export declare const DIRECTIONS: readonly ["ltr", "rtl"];
/** Text direction of a horizontal list: `ltr` or `rtl`. */
export type Direction = (typeof DIRECTIONS)[number];
/** True when `value` is one of `set`'s members; narrows an untyped string (a data attribute, a URL param). */
export declare function isMember<const T extends string>(set: readonly T[], value: string): value is T;
//#endregion