import { Platform } from "../core/vocabulary.js";
import { KeyStroke } from "../core/keys.js";
import { CommandManifest } from "../core/commands.js";
import { DispatchDecision, DispatchEnv, Explanation, Keyboard } from "../core/keyboard.js";
import { KeyState } from "./key-state.js";
import { Modality } from "./modality.js";
import { LayerSource } from "./layers.js";
//#region src/dom/attach.d.ts
/** The context keys the dom layer maintains (K31). Scope keys are `scope.<name>` on top of these. */
export declare const BUILT_IN_CONTEXT_KEYS: {
  /** Focus is in a text field, textarea, select or contenteditable. */
  readonly inputFocus: "inputFocus";
  /** An overlay is on top (the layer source says so). */
  readonly overlayOpen: "overlayOpen";
  /** The id of the overlay on top, `""` for the page. */
  readonly overlay: "overlay";
  /** `mac`, `win` or `linux`. */
  readonly platform: "platform";
  /** The innermost `data-kb-region` around focus, `""` outside every region. */
  readonly focusedRegion: "focusedRegion";
  /** The host router's current path, through the `route` option. */
  readonly route: "route";
  /** `keyboard`, `pointer` or `virtual` (K77). */
  readonly modality: "modality";
};
/** What one key event did, as the attachment reports it (the gallery log and devtools read it). */
export interface DomDispatch {
  /** `null` for a timed-out sequence fired by the chord timer. */
  readonly stroke: KeyStroke | null;
  readonly decision: DispatchDecision;
  /** What the dom layer told the engine (absent for owned keys and timer fires). */
  readonly env?: DispatchEnv;
  /**
   * Rule by rule, why the key did or did not fire (K35), taken BEFORE the
   * engine handled it, so it describes the state the key met. Computed only
   * while an `observe` listener is subscribed (devtools): dispatch pays
   * nothing for it otherwise.
   */
  readonly explanation?: Explanation;
}
/** Options for `attachKeyboard`: the document, listener phase, overlay stack, route and side features. */
export interface AttachOptions {
  /** The document to listen on. Default: the global `document`. Attach again for a same-origin iframe's document. */
  readonly document?: Document;
  /**
   * Whether to listen in the capture phase (K18). `false` listens in the bubble phase, after the target's own handlers.
   * @default true
   */
  readonly capture?: boolean;
  /** The overlay stack (K28). Without it the page is always on top. */
  readonly layers?: LayerSource;
  /** The router's current path for the `route` context key (K31). */
  readonly route?: () => string;
  /**
   * Whether to write `data-modality` on `<html>` (K76).
   * @default true
   */
  readonly modalityAttribute?: boolean;
  /**
   * Whether to scroll a keyboard-focused element past sticky headers (K80).
   * @default false
   */
  readonly reveal?: boolean;
  /** Called for every dispatch, also for keys a widget owns and for timer fires. */
  readonly onDispatch?: (dispatch: DomDispatch) => void;
  /**
   * The clock the chord timer compares with the engine's deadline. Must match the engine's `now`.
   * @default `Date.now`
   */
  readonly now?: () => number;
}
/** A keyboard connected to a document. */
export interface KeyboardAttachment {
  /** Held keys (K12). */
  readonly keys: KeyState;
  /** The current input modality (K77). */
  modality(): Modality;
  /** Hears every dispatch with its explanation until the returned function is called (the devtools trace, K35, K143). */
  observe(listener: (dispatch: DomDispatch) => void): () => void;
  /** Removes the listeners (the hub's when it was the last), the timer and the context keys. */
  detach(): void;
}
/** Whether an element on the focus path owns this key (K92). */
export declare function ownsKey(elements: readonly Element[], stroke: KeyStroke, platform: Platform): boolean;
/**
 * Connects `keyboard` to a document until `detach`
 * (`attachKeyboard(kb, { document, layers })`). Returns a no-op attachment
 * where there is no DOM (SSR).
 */
export declare function attachKeyboard<M extends CommandManifest>(keyboard: Keyboard<M>, options?: AttachOptions): KeyboardAttachment;
/** Marks `el` as the scope `name` (K27, K131) until the returned function is called: bindings with `when: "scope.<name>"` fire only while focus is inside it. */
export declare function elementScope(el: Element, name: string): () => void;
/** The `when` clause for a scope: `scope.<name>` (K27). */
export declare function scopeWhen(name: string): string;
//#endregion