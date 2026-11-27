import { PanelTransition } from "../core/disclosure.js";
import { PartProps } from "./componentProps.js";
import { ChangeEventDetails } from "./eventDetails.js";
import { NativeButtonProps } from "./buttonProps.js";
import * as React from "react";
//#region src/react/collapsible.d.ts
type CollapsibleChangeReason = "trigger-press" | "none";
/** The change details a collapsible reports. Its own name: the namespace member `ChangeEventDetails` re-exports it, which a declaration bundler would otherwise emit as a type that refers to itself. */
export type CollapsibleChangeEventDetails = ChangeEventDetails<CollapsibleChangeReason>;
/** What {@link useCollapsibleRoot} takes. */
export interface UseCollapsibleRootParameters {
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  /** Called with the requested state before it applies; `details.cancel()` refuses it. */
  onOpenChange: (open: boolean, details: ChangeEventDetails<CollapsibleChangeReason>) => void;
  disabled?: boolean | undefined;
}
/** What {@link useCollapsibleRoot} returns, and the context the trigger and panel read. */
export interface CollapsibleRootContextValue {
  open: boolean;
  disabled: boolean;
  panelId: string;
  setPanelIdOverride: (id: string | undefined) => void;
  /** The panel is in the tree and showing (open, or finishing its exit animation). */
  mounted: boolean;
  transitionStatus: PanelTransition;
  height: number | undefined;
  width: number | undefined;
  setSize: (size: {
    height: number | undefined;
    width: number | undefined;
  }) => void;
  setMounted: (mounted: boolean) => void;
  setTransitionStatus: (status: PanelTransition) => void;
  panelRef: React.RefObject<HTMLElement | null>;
  /** Open the panel because the browser found text inside it. */
  openFromFind: (event: Event) => void;
  handleTrigger: (event: React.MouseEvent | React.KeyboardEvent) => void;
  onOpenChange: UseCollapsibleRootParameters["onOpenChange"];
  /** The part's state (`open`, `disabled`, `transitionStatus`), for attributes and `className` / `style` functions. */
  state: CollapsibleState;
}
/** The state a collapsible's parts expose to `className`, `style` and `render`. */
export interface CollapsibleState {
  open: boolean;
  disabled: boolean;
  transitionStatus: PanelTransition;
}
/** The enclosing collapsible (or accordion item); throws outside one. */
export declare function useCollapsibleRootContext(): CollapsibleRootContextValue;
/** Open state, the panel's mount and size bookkeeping, and the trigger handler. See the file comment. */
export declare function useCollapsibleRoot({ open: openParam, defaultOpen, onOpenChange, disabled }: UseCollapsibleRootParameters): CollapsibleRootContextValue;
/** What {@link useCollapsiblePanel} takes. */
export interface UseCollapsiblePanelParameters {
  /** Keep the panel in the tree with `hidden="until-found"` so find-in-page can open it. */
  hiddenUntilFound: boolean;
  /** The id for the panel element (the caller's, else the root's). */
  id: string;
  externalRef: React.Ref<HTMLElement> | undefined;
}
/**
 * Drive the panel through its states. Opening: mount, measure the content, publish the pixel size, drop
 * `starting` two frames later (so a `height` transition runs from 0), then go back to `auto` when it ends.
 * Closing: publish the pixel size, add `ending` a frame later, unmount when the animation ends. A panel with
 * no animation or transition mounts and unmounts at once, and one that is open when it first renders neither
 * animates nor measures.
 */
export declare function useCollapsiblePanel({ hiddenUntilFound, id, externalRef }: UseCollapsiblePanelParameters): {
  props: Record<string, unknown>;
};
export interface CollapsibleRootProps extends PartProps<"div", CollapsibleState> {
  /** The controlled open state. */
  open?: boolean | undefined;
  /** The open state to start with. @default false */
  defaultOpen?: boolean | undefined;
  /** Called when the trigger (or find-in-page) asks to change the state; `details.cancel()` refuses. */
  onOpenChange?: ((open: boolean, details: ChangeEventDetails<CollapsibleChangeReason>) => void) | undefined;
  /** Block the trigger. @default false */
  disabled?: boolean | undefined;
}
/** Groups a trigger and a panel and owns whether the panel is open. */
export declare const CollapsibleRoot: React.ForwardRefExoticComponent<Omit<CollapsibleRootProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export declare namespace CollapsibleRoot {
  type State = CollapsibleState;
  type Props = CollapsibleRootProps;
  type ChangeEventReason = CollapsibleChangeReason;
  type ChangeEventDetails = CollapsibleChangeEventDetails;
}
export interface CollapsibleTriggerProps extends NativeButtonProps, PartProps<"button", CollapsibleState> {}
/** The button that toggles the panel. Stays focusable while disabled, announcing `aria-disabled`. */
export declare const CollapsibleTrigger: React.ForwardRefExoticComponent<Omit<CollapsibleTriggerProps, "ref"> & React.RefAttributes<HTMLButtonElement>>;
export declare namespace CollapsibleTrigger {
  type State = CollapsibleState;
  type Props = CollapsibleTriggerProps;
}
export interface CollapsiblePanelProps extends PartProps<"div", CollapsibleState> {
  /** Keep the panel in the DOM (hidden) while closed. @default false */
  keepMounted?: boolean | undefined;
  /** Keep the panel in the DOM with `hidden="until-found"` so find-in-page can open it. @default false */
  hiddenUntilFound?: boolean | undefined;
}
/** The content the trigger shows and hides. */
export declare const CollapsiblePanel: React.ForwardRefExoticComponent<Omit<CollapsiblePanelProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export declare namespace CollapsiblePanel {
  type State = CollapsibleState;
  type Props = CollapsiblePanelProps;
}
//#endregion
export {};