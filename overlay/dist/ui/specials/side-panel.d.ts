import { ModalMode } from "../../core/policy.js";
import "../../core/index.js";
import { SheetWidth } from "../presentation.js";
import { LayoutProps, PresetProps } from "../preset.js";
//#region src/ui/specials/side-panel.d.ts
/** How a side panel shares the screen: `push` narrows the page beside it, `overlay` slides over the page. */
export declare const SIDE_PANEL_MODES: readonly ["push", "overlay"];
/** A side panel's mode: one of `SIDE_PANEL_MODES`. */
export type SidePanelMode = (typeof SIDE_PANEL_MODES)[number];
/** Logical edges only: a side panel sits beside the content, never above or below it. */
export type SidePanelSide = "start" | "end";
export interface SidePanelProps<R = unknown> extends Omit<PresetProps<R>, "modal">, LayoutProps {
  /**
   * Whether the panel pushes the page aside (`push`) or slides over it (`overlay`).
   * @default "push"
   */
  readonly mode?: SidePanelMode;
  /**
   * The edge the panel sits on; mirrors under `dir="rtl"`.
   * @default "end"
   */
  readonly side?: SidePanelSide;
  /**
   * Token (`sm` 320, `md` 400, `lg` 560, `xl` 720) or px. The starting width when `persistWidthKey` has none stored.
   * @default "md"
   */
  readonly width?: SheetWidth;
  /** Drag the inner edge (or ←/→ on it) to resize. */
  readonly resizable?: boolean;
  /** localStorage key the resized width persists under (per viewer; storage failures are ignored). */
  readonly persistWidthKey?: string;
  /**
   * Whether the panel blocks the page, in overlay mode only (`false` keeps the page usable). Push mode is never modal.
   * @default false
   */
  readonly modal?: ModalMode;
}
/** A panel beside the page content (inspector, details, chat) that pushes the page aside or slides over it, optionally resizable. */
export declare function SidePanel<R = unknown>({ mode, side, width, resizable, persistWidthKey, modal, title, description, footer, closeButton, headerActions, bodyClassName, children, ...preset }: SidePanelProps<R>): import("react/jsx-runtime").JSX.Element;
//#endregion