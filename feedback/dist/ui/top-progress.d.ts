import { TopProgressStore } from "../core/top-progress.js";
import "../core/index.js";
import { ProgressTone } from "./progress.js";
//#region src/ui/top-progress.d.ts
/** The width the bar holds while loading under reduced motion, %. */
export declare const TOP_PROGRESS_REDUCED_MOTION_VALUE = 30;
/** The bar's thickness: `xs` 2px (default), `sm` 4px, `md` 6px (feedback's linear progress sizes). */
export type TopProgressSize = "xs" | "sm" | "md";
export interface TopProgressProps {
  /** The store it follows; the default is the shared one the `topProgress` calls drive. @default `topProgress` */
  readonly store?: TopProgressStore;
  /** Drive the store from a boolean (a router's pending state); leave it out to drive the store with `start` / `done`. */
  readonly loading?: boolean;
  /** ms a `loading` must last before the bar shows. @default 150 */
  readonly delay?: number;
  /** The bar's thickness; `xs` is 2px. @default "xs" */
  readonly size?: TopProgressSize;
  /** The bar's colour; `default` is the brand colour. @default "default" */
  readonly tone?: ProgressTone;
  /** The bar's stacking order, above the page's sticky headers and popups' 50. @default 100 */
  readonly zIndex?: number;
  /** Render at the end of the body (or the portal container) instead of in place. @default true */
  readonly withinPortal?: boolean;
  /** The element that gets `aria-busy` while loading; default the page's `<main>`, else the body. */
  readonly busyTarget?: () => HTMLElement | null;
  /** Announced once (politely) when a load starts, e.g. "Loading page". */
  readonly label?: string;
  /** Classes for the bar's fixed box; `absolute` with `withinPortal={false}` pins it to the top of a positioned box instead of the page. */
  readonly className?: string;
}
/** The fixed bar along the top of the page; see the file header. */
export declare function TopProgress({ store, loading, delay, size, tone, zIndex, withinPortal, busyTarget, label, className }: TopProgressProps): import("react/jsx-runtime").JSX.Element;
//#endregion