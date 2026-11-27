import { ANCHOR_HIDDEN_ATTRIBUTE as BASE_UI_ANCHOR_HIDDEN_ATTRIBUTE, Cleanup, DEFAULT_PLACEMENT, Positioner, PositionerAlign as PopoverAlign, PositionerPlacement as Placement, PositionerSide as PopoverSide, cssAnchorPositioner, effectivePositioner, floatingUiPositioner, supportsCssAnchorPositioning } from "@kitora/primitives/dom";
//#region src/ui/anchored/positioner.d.ts
/** Physical sides of the anchor the popup sits on. */
export declare const POPOVER_SIDES: readonly ["top", "bottom", "left", "right"];
/** Alignment along the anchor's edge. */
export declare const POPOVER_ALIGNS: readonly ["start", "center", "end"];
//#endregion
export { BASE_UI_ANCHOR_HIDDEN_ATTRIBUTE, type Cleanup, DEFAULT_PLACEMENT, type Placement, type PopoverAlign, type PopoverSide, type Positioner, cssAnchorPositioner, effectivePositioner, floatingUiPositioner, supportsCssAnchorPositioning };