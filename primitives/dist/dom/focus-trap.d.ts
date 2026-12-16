import { FocusTarget } from "../core/focus.js";
//#region src/dom/focus-trap.d.ts
/** What the trap focuses when it starts: nothing (`false`), an element, or a function that picks one (null or `true` means the default). */
export type InitialFocus = false | HTMLElement | (() => HTMLElement | boolean | null | undefined);
/** Where focus goes when the trap is released: nothing (`false`), an element or target, or a function that picks one (null or undefined means the default, `false` means nothing). */
export type ReturnFocus = false | HTMLElement | FocusTarget | (() => HTMLElement | FocusTarget | null | undefined | false);
/** Options for `trapFocus`: the container, whether Tab wraps, and where focus goes at the start and at the end. */
export interface FocusTrapOptions {
  /** The region focus is held in. */
  readonly container: HTMLElement;
  /** True (default): Tab wraps and focus that escapes is pulled back, with guards. False: only initial and return focus. */
  readonly trap?: boolean;
  /** Only the active trap enforces; a trap under another layer is paused. Default: always active. */
  readonly isActive?: () => boolean;
  /** Is `node` inside this trap's scope? Default: inside `container`. A layered owner also accepts its child layers' regions. */
  readonly contains?: (node: Node) => boolean;
  /**
   * Focus that lands outside the container but that this accepts is left alone (not pulled back): a popup the
   * a node something else added to the body while the trap ran. Asked only for nodes `contains` rejected. What the trap's own content opens in a portal is `acceptsEvent`'s.
   */
  readonly accepts?: (node: Node) => boolean;
  /**
   * The same decision made from the focus event itself, asked after React's capture handlers ran (`afterCapture`): did
   * this focus change happen inside the React tree of the trap's layer (a portal descendant)? `useFocusTrap` answers it
   * from the layer's `onFocusCapture` mark.
   */
  readonly acceptsEvent?: (event: FocusEvent) => boolean;
  /**
   * Default: the first tab stop in the container, else the container itself. The first tab stop is skipped for the
   * container when it lies outside the visible part of a region that scrolls inside the container (a tall panel whose
   * only tab stop is a link at its end): focusing it would scroll the panel and hide its top, its title. An element
   * picked here is focused as picked.
   */
  readonly initialFocus?: InitialFocus;
  /** Default: the element that was focused when the trap started. */
  readonly returnFocus?: ReturnFocus;
  /** Where focus goes when neither the picked target nor the element focused at the start can take it (the trigger of a dialog opened by a shortcut that is gone by now). Read when the trap is released. */
  readonly returnFocusFallback?: () => HTMLElement | FocusTarget | null | undefined;
}
/** A running focus trap, returned by `trapFocus`. */
export interface FocusTrap {
  /** Ends the trap, removes its guards and listeners and returns focus. Safe to call twice. */
  release(): void;
}
/** Starts a trap and focuses inside it. */
export declare function trapFocus(options: FocusTrapOptions): FocusTrap;
//#endregion