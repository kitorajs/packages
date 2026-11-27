//#region src/react/visuallyHidden.ts
const HIDDEN = {
	clipPath: "inset(50%)",
	overflow: "hidden",
	whiteSpace: "nowrap",
	border: 0,
	padding: 0,
	width: 1,
	height: 1,
	margin: -1
};
/** For a hidden input that has no `name` (it submits nothing): pinned to the viewport corner. */
const visuallyHidden = {
	...HIDDEN,
	position: "fixed",
	top: 0,
	left: 0
};
/** For a hidden input with a `name` (it submits): stays in its container so the browser's validation bubble points at the control. */
const visuallyHiddenInput = {
	...HIDDEN,
	position: "absolute"
};
//#endregion
export { visuallyHidden, visuallyHiddenInput };
