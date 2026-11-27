import { A11yPolicy, DropOperation, DropPosition, EndReason } from "../core/vocabulary.js";
import { FrameScheduler } from "./pointer-sensor.js";
import { DomDnd } from "./dom-dnd.js";
import { KeyboardMode } from "./env.js";
//#region src/dom/a11y.d.ts
/** Marks the kit's live region. */
export declare const LIVE_REGION_ATTR = "data-dnd-live";
/** Marks a hidden instructions element; its value is the instruction key (policy, mode, direction). */
export declare const INSTRUCTIONS_ATTR = "data-dnd-instructions";
/** Frames the focus restore waits for a moved item to (re)mount before giving up (a commit that remounts it in another list). */
export declare const FOCUS_RESTORE_FRAMES = 10;
/** Longest label read from an element's text, in characters; longer text is cut (a card's whole body is not a name). */
export declare const MAX_LABEL_LENGTH = 60;
/** What every announcement gets. Positions are 1-based; null when they do not apply (over nothing, a tree). */
export interface DndMessageContext {
  /** The dragged item's name. */
  readonly item: string;
  /** Items in the drag: 1, or the size of a multi-select batch (D96). */
  readonly count: number;
  /** The target's name (an item or a list); null over nothing. */
  readonly target: string | null;
  readonly position: DropPosition | null;
  /** Where the item will be (or is) in `list`, 1-based; null over nothing or in a tree. */
  readonly index: number | null;
  /** Items in `list` with the dragged ones counted in. */
  readonly total: number | null;
  /** The destination (or home) list's name. */
  readonly list: string | null;
  /** True when the destination list is not the one the drag started in. */
  readonly otherList: boolean;
  /** True when the item sits in a tree (positions are words, not numbers). */
  readonly tree: boolean;
  readonly operation: DropOperation;
  readonly policy: A11yPolicy;
  readonly dir: "ltr" | "rtl";
  /** Why the drag ended; null while it is live. */
  readonly reason: EndReason | null;
}
/** What the instructions get. */
export interface DndInstructionContext {
  readonly policy: A11yPolicy;
  readonly mode: KeyboardMode;
  readonly dir: "ltr" | "rtl";
}
/** The labels of the "Move to…" menu (D109). */
export interface DndMenuMessages {
  /** The menu button's name for `item`. */
  readonly trigger: (item: string) => string;
  readonly top: string;
  readonly up: string;
  readonly down: string;
  readonly bottom: string;
  /** "Move to `list`" for another list. */
  readonly toList: (list: string) => string;
}
/**
 * The message catalog (D106). Every key is replaceable; `defineDndMessages`
 * fills the rest from {@link DEFAULT_DND_MESSAGES}. Functions, not templates,
 * so a translation controls its own word order and plurals.
 */
export interface DndMessages {
  /** `aria-roledescription` of a handle or item ("draggable item"); empty string = none. */
  readonly roleDescription: string;
  /** The keyboard instructions read on focus (D107). */
  readonly instructions: (c: DndInstructionContext) => string;
  readonly pickedUp: (c: DndMessageContext) => string;
  readonly over: (c: DndMessageContext) => string;
  readonly overNothing: (c: DndMessageContext) => string;
  readonly dropped: (c: DndMessageContext) => string;
  /** Any end that is not a drop: `c.reason` says which (escape, outside, invalid, source-removed …). */
  readonly ended: (c: DndMessageContext) => string;
  readonly menu: DndMenuMessages;
}
/** The English catalog; see {@link DndMessages}. */
export declare const DEFAULT_DND_MESSAGES: DndMessages;
/** A partial catalog: top-level keys and menu labels, each optional. */
export type DndMessagesInput = Partial<Omit<DndMessages, "menu">> & {
  readonly menu?: Partial<DndMenuMessages>;
};
/** `base` with `overrides` on top, key by key (D106). */
export declare function defineDndMessages(overrides?: DndMessagesInput, base?: DndMessages): DndMessages;
/** The kit's live region: one per document, shared by every surface (D105). */
export interface LiveRegion {
  readonly element: HTMLElement;
  /** Speaks `text` (a repeat of the last text is still spoken). */
  announce(text: string): void;
  /** Releases this user's share; the element is removed with the last one. */
  release(): void;
}
/** Joins (or creates) `doc`'s polite live region; see {@link LiveRegion}. */
export declare function createLiveRegion(doc?: Document): LiveRegion;
/** The spoken name of a draggable or target element (see {@link LABEL_ATTR}). */
export declare function labelOf(el: Element | undefined, fallback: string): string;
/** Where keyboard focus lands for draggable `el` (`id`): its handles, else itself (D113). */
export declare function focusTargetsOf(el: Element, id: string): Element[];
/** `attachA11y` options. */
export interface A11yOptions {
  /** Catalog overrides for this surface (D106). */
  readonly messages?: DndMessagesInput;
  /** The policy where no `data-dnd-a11y` ancestor names one; default `grab-arrow`. */
  readonly policy?: A11yPolicy;
  /** Announce through the live region; default true. */
  readonly announce?: boolean;
  /** Put focus back on the moved item after a drop or cancel; default true. */
  readonly restoreFocus?: boolean;
  /** Names items and targets; default {@link labelOf} on the element, else the id. */
  readonly label?: (id: string, el: Element | undefined) => string;
  /** Every announcement, as spoken (logging, tests, a visible status line). */
  readonly onAnnounce?: (text: string) => void;
  /** Frame scheduler for the focus restore; default `requestAnimationFrame`. */
  readonly schedule?: FrameScheduler;
}
/** What `attachA11y` returns. */
export interface A11y {
  readonly messages: DndMessages;
  /** Speaks `text` through the shared live region (an app's own message: "3 cards archived"). */
  announce(text: string): void;
  destroy(): void;
}
/**
 * Announcements, instructions, handle semantics and focus restore for one
 * dom instance; see the file header. A no-op on a server.
 */
export declare function attachA11y<TData>(dnd: DomDnd<TData>, options?: A11yOptions): A11y;
//#endregion