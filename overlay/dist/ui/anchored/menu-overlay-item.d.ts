import { OverlayResult } from "../../core/result.js";
import "../../core/index.js";
import { ScopeOpenSpec } from "../../react/provider.js";
import "../../react/index.js";
import { ReactNode } from "react";
//#region src/ui/anchored/menu-overlay-item.d.ts
/**
 * The trigger of the menu `item` sits in: Base UI marks the active trigger with
 * `aria-controls` = the open menu popup's id. Null for a context menu (its
 * "trigger" is an area, not a focus target) or a menu without an id.
 */
export declare function findMenuTrigger(item: Element): HTMLElement | null;
export interface MenuOverlayItemProps<R> {
  /** The entry to open: kind (default `dialog`), surface, name, modal, dismiss, guards, parent. */
  readonly overlay: Partial<ScopeOpenSpec>;
  /** The overlay's body; reaches its controller with `useOverlay<R>()`. */
  readonly render: () => ReactNode;
  /** Called once when the opened overlay closes, with its result. */
  readonly onResult?: (result: OverlayResult<R>) => void;
  /** Where focus returns instead of the menu trigger (a context menu's row, say). */
  readonly returnFocus?: HTMLElement | null;
  /** Look of the menu item; `destructive` styles it as a dangerous action. */
  readonly variant?: "default" | "destructive";
  /** Whether the menu item is disabled. */
  readonly disabled?: boolean;
  /** Extra classes on the menu item. */
  readonly className?: string;
  /** Content of the menu item. */
  readonly children?: ReactNode;
}
/** A dropdown menu item that opens an overlay: the menu closes, the overlay opens outside the menu's tree, and focus returns to the menu trigger on close. */
export declare function MenuOverlayItem<R = unknown>({ overlay, render, onResult, returnFocus, variant, disabled, className, children }: MenuOverlayItemProps<R>): import("react/jsx-runtime").JSX.Element;
//#endregion