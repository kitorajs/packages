import { ToastPosition, ToastType } from "../core/toast.js";
import { ToastSwipeOption } from "../core/swipe.js";
import "../core/index.js";
import { ReactToast, ToasterApi } from "../react/toaster.js";
import { ToastItemState } from "../react/region.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/toaster.d.ts
/** Distance from the viewport (or container) edge, px. */
export declare const TOAST_OFFSET_PX = 16;
/** z-index of a contained region inside its container: above the container's content, nothing more. */
export declare const CONTAINED_Z_INDEX = 10;
/** Width of a toast column, px; narrower containers shrink it. */
export declare const TOAST_WIDTH_PX = 356;
/** A class per part of the toaster, merged after the part's own classes. */
export interface ToasterClassNames {
  readonly region?: string;
  readonly list?: string;
  readonly more?: string;
  readonly toast?: string;
  readonly body?: string;
  readonly icon?: string;
  readonly title?: string;
  readonly count?: string;
  readonly description?: string;
  readonly actions?: string;
  readonly action?: string;
  readonly cancel?: string;
  readonly close?: string;
  readonly timeBar?: string;
}
/** The icon per toast type: a node, or `false` for none. Missing types keep the default icon. */
export type ToastIcons = Partial<{ readonly [T in ToastType]: ReactNode | false; }>;
interface ItemContextValue extends ToastItemState {
  readonly toast: ReactToast;
}
/** The toast a part is inside; parts throw outside `ToastCard.Root`, where they have nothing to draw. */
export declare function useToastCard(): ItemContextValue;
export interface ToastRegionProps {
  /** The screen corner or edge this region's stack sits at. */
  readonly position: ToastPosition;
  /** Which toaster; defaults to the provider's, else the app-wide `toast`. */
  readonly toaster?: ToasterApi;
  /** Whether the stack is always laid out expanded instead of only on hover or focus. */
  readonly expand?: boolean;
  /** Whether the stack is expanded. Pass it to control it (hover and focus still pause). */
  readonly expanded?: boolean;
  /** Whether the stack starts expanded when `expanded` is not controlled. */
  readonly defaultExpanded?: boolean;
  /** Called when the stack expands or collapses, with the new state. */
  readonly onExpandedChange?: (expanded: boolean) => void;
  /**
   * Whether the region is positioned inside the nearest positioned ancestor instead of the viewport.
   * @default false
   */
  readonly contained?: boolean;
  /**
   * Distance from the screen (or container) edges, px.
   * @default 16
   */
  readonly offset?: number;
  /**
   * Accessible name of the region.
   * @default "Notifications"
   */
  readonly label?: string;
  /** Draws one toast; default {@link DefaultToast}. A `toast.custom` toast always draws its own `render` inside {@link ToastCard.Root}. */
  readonly renderToast?: (toast: ReactToast) => ReactNode;
  /**
   * Directions a swipe dismisses in: a list, or `"auto"` (left and right, plus the stack's edge under a coarse pointer).
   * @default ["left", "right"]
   */
  readonly swipeDirections?: ToastSwipeOption;
  /**
   * Whether the region spans the screen width (between the side offsets) under the `sm` breakpoint instead of the corner column.
   * @default false
   */
  readonly mobileFullWidth?: boolean;
  /** Registers the list for the focus hotkey (from `useToasterBindings`). */
  readonly listRef?: (el: HTMLElement | null) => void;
  /** Classes on the region. */
  readonly className?: string;
  /** A class per part (region, list, the "+N more" line). */
  readonly classNames?: Pick<ToasterClassNames, "region" | "list" | "more">;
}
/** One position's landmark and stack. Its toasts render through `renderToast`. */
export declare function ToastRegion({ position, toaster, expand, expanded, defaultExpanded, onExpandedChange, contained, offset, label, renderToast, swipeDirections, mobileFullWidth, listRef, className, classNames }: ToastRegionProps): import("react/jsx-runtime").JSX.Element;
export interface ToastCardRootProps {
  /** The toast this card draws. */
  readonly toast: ReactToast;
  /** The card's parts (`ToastCard.Icon`, `.Title`, `.Description`, `.Actions`, `.Close`, `.TimeBar`) or your own content. */
  readonly children: ReactNode;
  /** Classes on the card's `<li>`. */
  readonly className?: string;
  /** Tinted background per type; default from the toaster's `richColors`. */
  readonly richColors?: boolean;
}
/**
 * One toast. Its children sit in a measured body (the stack reads its natural
 * height from it); absolutely positioned parts (Close, TimeBar) anchor to the card.
 */
declare function Root({ toast: t, children, className, richColors }: ToastCardRootProps): import("react/jsx-runtime").JSX.Element;
/** The type icon; `icon` overrides it, `false` (here or in the toaster's `icons`) hides it. */
declare function Icon({ icon, className }: {
  /** Replaces the type icon; `false` hides it. */
  readonly icon?: ReactNode | false;
  /** Classes on the icon. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The title line (with the ×N dedupe count unless `count={false}`). */
declare function Title({ className, count }: {
  /** Classes on the title line. */
  readonly className?: string;
  /**
   * Whether the ×N dedupe count shows after the title.
   * @default true
   */
  readonly count?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The ×N badge of a deduped toast; nothing for a fresh one. */
declare function Count({ className }: {
  /** Classes on the badge. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The toast's description line under the title; nothing when it has none. */
declare function Description({ className }: {
  /** Classes on the description. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The toast's action button; closes the toast unless the action sets `keepOpen`. */
declare function Action({ className }: {
  /** Classes on the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The toast's cancel button, a ghost button beside the action; closes the toast unless the cancel sets `keepOpen`. */
declare function Cancel({ className }: {
  /** Classes on the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The action and cancel buttons in a row; nothing when the toast has neither. */
declare function Actions({ className }: {
  /** Classes on the row. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The × button; shown on hover and focus unless `always` (or the toaster's `closeButton`). */
declare function Close({ className, always, label }: {
  /** Classes on the button. */
  readonly className?: string;
  /** Whether the button always shows instead of only on hover and focus; omitted, the toaster's `closeButton` decides. */
  readonly always?: boolean;
  /**
   * Accessible name of the button.
   * @default "Close notification"
   */
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The run-down bar: frozen at the time left while paused, sliding to empty while running. */
declare function TimeBar({ className }: {
  /** Classes on the bar. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The compound toast parts. Compose them inside `<ToastRegion renderToast={…}>`. */
export declare const ToastCard: {
  readonly Root: typeof Root;
  readonly Icon: typeof Icon;
  readonly Title: typeof Title;
  readonly Count: typeof Count;
  readonly Description: typeof Description;
  readonly Actions: typeof Actions;
  readonly Action: typeof Action;
  readonly Cancel: typeof Cancel;
  readonly Close: typeof Close;
  readonly TimeBar: typeof TimeBar;
};
/** The default toast, built only from {@link ToastCard} parts. */
export declare function DefaultToast({ toast: t }: {
  /** The toast to draw. */
  readonly toast: ReactToast;
}): import("react/jsx-runtime").JSX.Element;
export interface ToasterLookProps {
  /**
   * A class per toast part.
   * @default {}
   */
  readonly classNames?: ToasterClassNames;
  /**
   * Icon per toast type (`false` hides one).
   * @default {}
   */
  readonly icons?: ToastIcons;
  /**
   * Whether cards get tinted backgrounds per type instead of a neutral card with a coloured icon.
   * @default false
   */
  readonly richColors?: boolean;
  /**
   * Whether the close button always shows instead of only on hover and focus.
   * @default false
   */
  readonly closeButton?: boolean;
  /**
   * Whether the default toast draws a bar that runs down with the time left.
   * @default false
   */
  readonly showProgress?: boolean;
  /** The regions or toast parts that take this look. */
  readonly children: ReactNode;
}
/** Sets the look (classes per part, icons, rich colours) for every toast part below it. */
export declare function ToasterLook({ classNames, icons, richColors, closeButton, showProgress, children }: ToasterLookProps): import("react/jsx-runtime").JSX.Element;
export interface ToasterProps {
  /** Which toaster to render; defaults to the provider's, else the app-wide `toast`. */
  readonly toaster?: ToasterApi;
  /**
   * Whether the stack is always laid out expanded instead of only on hover or focus.
   * @default false
   */
  readonly expand?: boolean;
  /** Controlled expanded state of every region (hover and focus still pause). */
  readonly expanded?: boolean;
  /** Whether the regions start expanded when `expanded` is not controlled. */
  readonly defaultExpanded?: boolean;
  /** Called when a region expands or collapses, with the new state. */
  readonly onExpandedChange?: (expanded: boolean) => void;
  /**
   * Whether the regions are positioned inside the nearest positioned ancestor instead of the viewport (a panel, a demo frame).
   * @default false
   */
  readonly contained?: boolean;
  /**
   * Whether the close button always shows instead of only on hover and focus.
   * @default false
   */
  readonly closeButton?: boolean;
  /**
   * Whether cards get tinted backgrounds per type instead of a neutral card with a coloured icon.
   * @default false
   */
  readonly richColors?: boolean;
  /**
   * Whether each toast draws a thin bar that runs down with the time left.
   * @default false
   */
  readonly showProgress?: boolean;
  /**
   * Key that focuses the toasts (`KeyboardEvent.key`); null turns it off.
   * @default "F8"
   */
  readonly hotkey?: string | null;
  /**
   * Distance from the screen (or container) edges, px.
   * @default 16
   */
  readonly offset?: number;
  /**
   * Accessible name of each region; the hotkey is added to it.
   * @default "Notifications"
   */
  readonly label?: string;
  /** Icon per toast type (`false` hides one). */
  readonly icons?: ToastIcons;
  /** Replaces the whole card; compose it from {@link ToastCard} parts to keep the behaviour. */
  readonly renderToast?: (toast: ReactToast) => ReactNode;
  /** Directions a swipe dismisses in: a list, or `"auto"` (left and right, plus the stack's edge, down at the bottom and up at the top, under a coarse pointer). Default left and right. */
  readonly swipeDirections?: ToastSwipeOption;
  /** Span the screen width (between the side offsets) under the `sm` breakpoint instead of keeping the corner column. Ignored for a `contained` toaster. */
  readonly mobileFullWidth?: boolean;
  /** Classes on every region (kept for the older single-class API; `classNames.region` is the same). */
  readonly className?: string;
  /** A class per part: the regions and every toast part. */
  readonly classNames?: ToasterClassNames;
}
/** The preset: one {@link ToastRegion} per position in use, each toast a {@link DefaultToast}. */
export declare function Toaster({ toaster, expand, expanded, defaultExpanded, onExpandedChange, contained, closeButton, richColors, showProgress, hotkey, offset, label, icons, renderToast, swipeDirections, mobileFullWidth, className, classNames }: ToasterProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};