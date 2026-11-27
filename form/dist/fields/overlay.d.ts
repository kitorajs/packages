import { FieldOverlayProps, FieldOverlayProps as FieldOverlayProps$1, FieldOverlaySurface, FieldSheetProps, FieldSheetProps as FieldSheetProps$1, SHEET_MEDIA_QUERY } from "@kitora/overlay";
//#region src/fields/overlay.d.ts
/** The two surfaces a picker can open on (the overlay kit's `FIELD_OVERLAY_SURFACES`). */
export declare const OVERLAY_SURFACES: readonly ["popover", "sheet"];
/** A surface a picker opens on: an anchored popover or a bottom sheet (see {@link OVERLAY_SURFACES}). */
export type OverlaySurface = FieldOverlaySurface;
/** English label of the sheet's close button (the catalog's `overlay.done`); the sheet itself uses the form's locale. */
export declare const SHEET_CLOSE_LABEL: "Done";
/**
 * The surface pickers open on right now: the `FieldConfigProvider overlay`
 * preference, and for `auto` the overlay kit's rule (a sheet below `md` or on
 * a touch pointer; the popover on the server and before hydration).
 */
export declare function useOverlaySurface(): OverlaySurface;
/** The overlay kit's `FieldSheet` with the form's "Done" and overlay boundary. */
declare function FieldSheet$1(props: FieldSheetProps): import("react/jsx-runtime").JSX.Element;
/** The overlay kit's `FieldOverlay` with the form's "Done" and overlay boundary. */
declare function FieldOverlay$1(props: FieldOverlayProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { FieldOverlay$1 as FieldOverlay, type FieldOverlayProps$1 as FieldOverlayProps, FieldSheet$1 as FieldSheet, type FieldSheetProps$1 as FieldSheetProps, SHEET_MEDIA_QUERY };