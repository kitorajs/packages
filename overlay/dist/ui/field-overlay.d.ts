import { FieldOverlaySurface } from "./responsive.js";
import { ReactNode, RefObject } from "react";
//#region src/ui/field-overlay.d.ts
export interface FieldSheetProps {
  /** Whether the sheet is open; the caller owns this state. */
  readonly open: boolean;
  /** Called when the sheet asks to open or close (Done, Escape, swipe-down), with the new state. */
  readonly onOpenChange: (open: boolean) => void;
  /** Heading of the sheet (the field's label): also the dialog's accessible name. */
  readonly title: ReactNode;
  /** The picker body shown in the sheet or the popover. */
  readonly children: ReactNode;
  /** Focused when the sheet opens (default: the first focusable, which is the close button when there is one). */
  readonly initialFocus?: RefObject<HTMLElement | null>;
  /** The header's close button text; default the catalog's `done` ("Done"). A form passes its own locale's word. */
  readonly closeLabel?: ReactNode;
  /**
   * Whether the header shows its close button. A sheet whose footer has its own Cancel turns it off (Escape and swipe-down still close).
   * @default true
   */
  readonly closeButton?: boolean;
  /** A footer pinned under the scrolling body (Apply / Cancel), padded for the home indicator. */
  readonly footer?: ReactNode;
  /** Extra classes on the sheet's popup. */
  readonly className?: string;
  /** Classes on the scrolling body. */
  readonly bodyClassName?: string;
  /**
   * The writing direction of the sheet's content (header, body, footer). The
   * sheet is portaled out of the field, so it does not inherit a `dir="rtl"`
   * set around the field; the caller passes the field's direction. Default: inherit (the document's).
   */
  readonly dir?: "ltr" | "rtl";
}
/**
 * A bottom sheet for a picker: the title and a "Done" button, a scrolling
 * body, an optional pinned footer, and padding for the home indicator. Modal:
 * focus is trapped inside, Escape and swipe-down close it, the page does not
 * scroll. Renders under the app's overlay provider, or a local one.
 */
export declare function FieldSheet({ open, onOpenChange, title, children, initialFocus, closeLabel, closeButton, footer, className, bodyClassName, dir }: FieldSheetProps): import("react/jsx-runtime").JSX.Element;
export interface FieldOverlayProps extends Omit<FieldSheetProps, "className"> {
  /** The surface from `useFieldOverlaySurface` (the caller also gates its popover root with it). */
  readonly surface: FieldOverlaySurface;
  /** How this widget shows `children` as a popover (e.g. wrapped in `<PopoverContent>`, or an absolutely placed panel). */
  readonly popover: (body: ReactNode) => ReactNode;
  /** Extra classes on the sheet's popup when the bottom sheet is used. */
  readonly sheetClassName?: string;
}
/**
 * Renders a picker body on the right surface: `popover(children)` for the
 * popover, a {@link FieldSheet} for the sheet. The caller keeps its own open
 * state and trigger, and gates its popover root with
 * `open && surface === "popover"` so only one of the two is ever open.
 */
export declare function FieldOverlay({ surface, popover, sheetClassName, ...sheet }: FieldOverlayProps): string | number | bigint | boolean | import("react/jsx-runtime").JSX.Element | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined;
//#endregion