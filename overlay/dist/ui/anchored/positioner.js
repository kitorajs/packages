import { ANCHOR_HIDDEN_ATTRIBUTE as BASE_UI_ANCHOR_HIDDEN_ATTRIBUTE, DEFAULT_PLACEMENT, cssAnchorPositioner, effectivePositioner, floatingUiPositioner, supportsCssAnchorPositioning } from "@kitora/primitives/dom";
//#region src/ui/anchored/positioner.ts
/** Physical sides of the anchor the popup sits on. */
const POPOVER_SIDES = [
	"top",
	"bottom",
	"left",
	"right"
];
/** Alignment along the anchor's edge. */
const POPOVER_ALIGNS = [
	"start",
	"center",
	"end"
];
//#endregion
export { BASE_UI_ANCHOR_HIDDEN_ATTRIBUTE, DEFAULT_PLACEMENT, POPOVER_ALIGNS, POPOVER_SIDES, cssAnchorPositioner, effectivePositioner, floatingUiPositioner, supportsCssAnchorPositioning };
