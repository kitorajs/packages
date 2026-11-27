import { ModalScroll, ModalSize, SheetSide, SheetWidth, SnapPoint } from "./presentation.js";
import { PresetLayoutProps, PresetProps } from "./preset.js";
import { Breakpoint, ModalSurface, SurfaceSpec } from "./responsive.js";
//#region src/ui/presets.d.ts
export interface ModalProps<R = unknown, P = void> extends PresetProps<R, P>, PresetLayoutProps<P> {
  /** Width step (O30); default `md`. */
  readonly size?: ModalSize;
  /** `body` (default): header/footer sticky, body scrolls. `overlay`: the whole dialog scrolls in the viewport (O29). */
  readonly scroll?: ModalScroll;
  /** Fullscreen below this breakpoint, centred from it up (O28). */
  readonly fullscreenBelow?: Breakpoint;
}
/** A centred dialog. Results flow through `onResult` / `useOverlay<R>().resolve` from the body. */
export declare function Modal<R = unknown, P = void>({ size, scroll, fullscreenBelow, title, description, footer, closeButton, headerActions, bodyClassName, children, ...preset }: ModalProps<R, P>): import("react/jsx-runtime").JSX.Element;
export interface SheetProps<R = unknown, P = void> extends PresetProps<R, P>, PresetLayoutProps<P> {
  /** Logical side (RTL-correct); default `end`. */
  readonly side?: SheetSide;
  /** Token (`sm` 320, `md` 400, `lg` 560, `xl` 720) or px; default `md`. Start/end sheets only. */
  readonly width?: SheetWidth;
  /** Drag (or ←/→ on the grip) to resize; start/end sheets only. */
  readonly resizable?: boolean;
  /** localStorage key the resized width persists under. */
  readonly persistWidthKey?: string;
}
/** An edge sheet that swipes toward its edge to dismiss. */
export declare function Sheet<R = unknown, P = void>({ side, width, resizable, persistWidthKey, title, description, footer, closeButton, headerActions, bodyClassName, children, ...preset }: SheetProps<R, P>): import("react/jsx-runtime").JSX.Element;
export interface BottomSheetProps<R = unknown, P = void> extends PresetProps<R, P>, PresetLayoutProps<P> {
  /** Snap heights (0–1 = fraction of the viewport, px number, or `"px"`/`"rem"` string), smallest first (O27). */
  readonly snapPoints?: readonly SnapPoint[];
  /** Snap point the sheet opens at when `snapPoint` is not controlled. */
  readonly defaultSnapPoint?: SnapPoint | null;
  /** Controlled snap point; pair with `onSnapPointChange`. */
  readonly snapPoint?: SnapPoint | null;
  /** Called when the user drags the sheet to another snap point, with that point (null when it leaves every point). */
  readonly onSnapPointChange?: (point: SnapPoint | null) => void;
  /** Scale the page behind it (wrap the page in `OverlayIndent`) (O35). */
  readonly indent?: boolean;
  /** The drag handle bar; default true. (`handle` is the O17 overlay handle every preset takes.) */
  readonly dragHandle?: boolean;
}
/** A bottom sheet with swipe-down dismiss, optional snap points and background indent. */
export declare function BottomSheet<R = unknown, P = void>({ snapPoints, defaultSnapPoint, snapPoint, onSnapPointChange, indent, dragHandle, title, description, footer, closeButton, headerActions, bodyClassName, children, ...preset }: BottomSheetProps<R, P>): import("react/jsx-runtime").JSX.Element;
export interface ResponsiveOverlayProps<R = unknown, P = void> extends PresetProps<R, P>, PresetLayoutProps<P>, Omit<ModalProps<R, P>, keyof PresetProps<R, P> | keyof PresetLayoutProps<P> | "fullscreenBelow">, Omit<SheetProps<R, P>, keyof PresetProps<R, P> | keyof PresetLayoutProps<P>>, Omit<BottomSheetProps<R, P>, keyof PresetProps<R, P> | keyof PresetLayoutProps<P>> {
  /** A surface or a breakpoint map, e.g. `{ base: "bottom-sheet", md: "center" }` (O26). */
  readonly surface: SurfaceSpec;
  /** What the server and hydration render; default `surface.base`. */
  readonly ssrSurface?: ModalSurface;
}
/**
 * One declaration, a surface per breakpoint. The resolved surface is a PROP of
 * the one Drawer root, so crossing a breakpoint while open keeps the body
 * mounted (its state, focus and typed input survive). Every surface's options
 * may be given at once; each applies only while its surface is active.
 */
export declare function ResponsiveOverlay<R = unknown, P = void>({ surface: spec, ssrSurface, size, scroll, side, width, resizable, persistWidthKey, snapPoints, defaultSnapPoint, snapPoint, onSnapPointChange, indent, dragHandle, title, description, footer, closeButton, headerActions, bodyClassName, children, ...preset }: ResponsiveOverlayProps<R, P>): import("react/jsx-runtime").JSX.Element;
//#endregion