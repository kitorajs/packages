//#region src/core/vocabulary.ts
/**
* Where a drag is. `pending` = pressed but the activation constraint is not met
* yet (a click is still possible); `dropping` = an async accept or an async
* commit is in flight, so a second drag cannot start.
*/
const DRAG_PHASES = [
	"idle",
	"pending",
	"dragging",
	"dropping"
];
/**
* The input driving a drag. The first three mirror `PointerEvent.pointerType`;
* `keyboard` and `script` are the keyboard and scripted sensors; `native` is the
* HTML5 bridge (OS files). Activation constraints are chosen per kind (D10).
*/
const POINTER_KINDS = [
	"mouse",
	"touch",
	"pen",
	"keyboard",
	"script",
	"native"
];
/** Where a move lands relative to its target item. `inside` = combine / reparent (tree, D44). */
const DROP_POSITIONS = [
	"before",
	"after",
	"inside"
];
/** What a drop does, like the OS: Alt (or Ctrl) copies, Ctrl+Shift (or Cmd+Alt) links (D60). */
const DROP_OPERATIONS = [
	"move",
	"copy",
	"link"
];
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
const END_REASONS = [
	"drop",
	"escape",
	"outside",
	"invalid",
	"source-removed",
	"pointer-lost",
	"programmatic"
];
/** What the source shows while dragging; `clone` is the default. Read by the dom layer; the core only carries it. */
const FEEDBACK_MODES = [
	"move",
	"clone",
	"none"
];
/**
* Keyboard and screen-reader drag models; grab-arrow is the
* default. `none` turns keyboard dragging off for one surface (its keys belong
* to something else, such as Space selecting in a media grid): no pick-up, no
* instructions, no drag role description; pointer drags are unchanged.
*/
const A11Y_POLICIES = [
	"grab-arrow",
	"menu",
	"clipboard",
	"none"
];
/**
* How a sortable target reacts to a drop (D36). `shift`: the moved item is
* inserted before / after the target and the rest shift. `swap`: the moved item
* and the target exchange places, nothing else moves.
*/
const SORT_STRATEGIES = ["shift", "swap"];
/**
* What a drop target is. `item`: a sortable item (its rect decides before /
* after / inside); `container`: a list, column or zone (the move lands at its
* end, `MoveOp.to.target` is null).
*/
const TARGET_KINDS = ["item", "container"];
/** The axis of a list, and of the axis-lock modifier (D79). */
const AXES = ["x", "y"];
/** Rect edges, for the closest-edge hitbox (D55). */
const EDGES = [
	"top",
	"right",
	"bottom",
	"left"
];
/** Text direction of a horizontal list; `rtl` mirrors before / after (D48). */
const DIRECTIONS = ["ltr", "rtl"];
/** True when `value` is one of `set`'s members; narrows an untyped string (a data attribute, a URL param). */
function isMember(set, value) {
	return set.some((member) => member === value);
}
//#endregion
export { A11Y_POLICIES, AXES, DIRECTIONS, DRAG_PHASES, DROP_OPERATIONS, DROP_POSITIONS, EDGES, END_REASONS, FEEDBACK_MODES, POINTER_KINDS, SORT_STRATEGIES, TARGET_KINDS, isMember };
