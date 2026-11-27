"use client";
import { EN_MESSAGES } from "../core/messages.js";
import { useMessages } from "../react/messages.js";
import { useFieldConfig } from "./field-config.js";
import { OverlayBoundary } from "./overlay-boundary.js";
import { jsx } from "react/jsx-runtime";
import { FIELD_OVERLAY_SURFACES, FieldOverlay, FieldSheet, SHEET_MEDIA_QUERY, useFieldOverlaySurface } from "@kitora/overlay";
//#region src/fields/overlay.tsx
/** The two surfaces a picker can open on (the overlay kit's `FIELD_OVERLAY_SURFACES`). */
const OVERLAY_SURFACES = FIELD_OVERLAY_SURFACES;
/** English label of the sheet's close button (the catalog's `overlay.done`); the sheet itself uses the form's locale. */
const SHEET_CLOSE_LABEL = EN_MESSAGES["overlay.done"];
/**
* The surface pickers open on right now: the `FieldConfigProvider overlay`
* preference, and for `auto` the overlay kit's rule (a sheet below `md` or on
* a touch pointer; the popover on the server and before hydration).
*/
function useOverlaySurface() {
	return useFieldOverlaySurface(useFieldConfig().overlay);
}
/** The overlay kit's `FieldSheet` with the form's "Done" and overlay boundary. */
function FieldSheet$1(props) {
	const msg = useMessages();
	return /* @__PURE__ */ jsx(OverlayBoundary, { children: /* @__PURE__ */ jsx(FieldSheet, {
		closeLabel: msg.t("overlay.done"),
		...props
	}) });
}
/** The overlay kit's `FieldOverlay` with the form's "Done" and overlay boundary. */
function FieldOverlay$1(props) {
	const msg = useMessages();
	if (props.surface === "popover") return /* @__PURE__ */ jsx(FieldOverlay, { ...props });
	return /* @__PURE__ */ jsx(OverlayBoundary, { children: /* @__PURE__ */ jsx(FieldOverlay, {
		closeLabel: msg.t("overlay.done"),
		...props
	}) });
}
//#endregion
export { FieldOverlay$1 as FieldOverlay, FieldSheet$1 as FieldSheet, OVERLAY_SURFACES, SHEET_CLOSE_LABEL, SHEET_MEDIA_QUERY, useOverlaySurface };
