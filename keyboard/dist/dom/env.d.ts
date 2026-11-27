import { Platform } from "../core/vocabulary.js";
//#region src/dom/env.d.ts
/** Marks a subtree as a named scope: while focus is inside it, the context key `scope.<name>` is true (K27, K131). Space-separated names allowed. */
export declare const SCOPE_ATTR = "data-kb-scope";
/** Marks a landmark region; the innermost one around focus is the `focusedRegion` context key (K31). */
export declare const REGION_ATTR = "data-kb-region";
/**
 * Keys a widget owns (K92): space-separated chords (`ArrowUp ArrowDown Home End j k`),
 * or `*` for every key. While focus is inside the element, the global
 * dispatcher leaves those keys to the widget's own handler.
 */
export declare const OWNS_ATTR = "data-kb-owns";
/** Marks a sticky header the focus reveal must scroll past (K80); `thead` counts without it. */
export declare const STICKY_ATTR = "data-kb-sticky";
/** The prefix of scope context keys (`scope.editor`). */
export declare const SCOPE_PREFIX = "scope.";
/** True when a DOM exists (a browser or jsdom), false on a server or in a worker. */
export declare function hasDom(): boolean;
/** True for an element node from any realm (the parent page or a same-origin iframe). */
export declare function isElementNode(value: unknown): value is Element;
/** The parent of `node` across shadow boundaries: its slot, its parent element, else its shadow host. */
export declare function composedParent(node: Element): Element | null;
/** `node` and its composed ancestors, innermost first. */
export declare function composedAncestors(node: Element): Element[];
/**
 * Elements on an event's composed path, innermost first (K94): a key typed in
 * an input inside an open shadow root reports the input, not the host.
 */
export declare function eventElements(event: Event): Element[];
/** The focused element, descending into open shadow roots (`document.activeElement` stops at the host). */
export declare function deepActiveElement(doc: Document): Element | null;
/**
 * Whether typing into `el` produces text (K88, K90): a text-like `input`, a
 * `textarea`, a `select` (letters pick options), an element with
 * `role="textbox"` (custom editors), or `contenteditable` other than `false`.
 * Inherited `contenteditable` is the caller's walk (`isEditablePath`).
 */
export declare function isEditableElement(el: Element): boolean;
/**
 * Whether the innermost element of `elements` (a composed path, innermost
 * first) is a typing target (K88, K90, K94). Walks up for an inherited
 * `contenteditable`: the nearest element that sets the attribute decides, so a
 * `contenteditable="false"` island inside a rich-text editor counts as not
 * editable.
 */
export declare function isEditablePath(elements: readonly Element[]): boolean;
/** Space-separated tokens of `attr` on every element of `elements`, innermost first. */
export declare function attributeTokens(elements: readonly Element[], attr: string): string[];
/** The platform the page runs on, from `navigator.platform` (feature data, not a UA sniff); `win` when unknown. For hosts building their keyboard. */
export declare function detectPlatform(nav?: Pick<Navigator, "platform"> | undefined): Platform;
//#endregion