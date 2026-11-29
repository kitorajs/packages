import { ArrayNode, CompositeNode, OptionItem, Text } from "./types.js";
import { Translator } from "../messages.js";
import "./registry.js";
//#region src/core/model/runtime.d.ts
/** Effects triggered by effect writes stop after this many levels. */
export declare const MAX_EFFECT_DEPTH = 8;
/** English message for a value no longer among its field's options (prefill keeps it, validation flags it); the catalog key is `staleOption`. */
export declare const STALE_OPTION_MESSAGE: string;
/** Which row-count limit of an array a message is about. */
export type ArrayBound = "min" | "max";
/**
 * The display text for an array's `bound` limit: the node's own message or the
 * catalog default (`array.min` is phrased as a reason, "required", because it
 * also explains a disabled Remove), with `{n}` filled. Shared by validation and
 * every gated control so the reason a button is disabled always matches the
 * issue a submit reports — pass the form's translator so both speak its locale.
 */
export declare function arrayLimitMessage(node: Pick<ArrayNode, "min" | "max" | "minMessage" | "maxMessage">, bound: ArrayBound, messages?: Translator): string;
/** A named async loader: gets the dependency VALUES in `deps` order. */
export type ModelLoader = (ctx: {
  deps: unknown[];
  query?: string;
  signal: AbortSignal;
  path: string;
}) => Promise<{
  options?: unknown[];
  value?: unknown;
}>;
/** Model-derived state of one path, mirrored onto its `FieldRecord`. */
export interface RuleState {
  /** Whether the path is active (visible and sent); `false` when a rule hides it. */
  active: boolean;
  /** Whether the model makes the path required. */
  required: boolean;
  /** Whether a `disabledIf` rule disables the path. */
  disabled: boolean;
  /** Whether a `readOnlyIf` rule makes the path read-only. */
  readOnly: boolean;
  /** The field's current options, when the model supplies them. */
  options?: readonly OptionItem[];
  /** Gap H — the first non-empty link of the field's `inherit` chain (absent without a chain or when every link is empty). */
  inherited?: unknown;
}
/** N11 — one composite in the walk: its node, where it evaluates, and its rule state (`required` is always false: a composite has no value of its own). */
export interface CompositeInstance {
  node: CompositeNode;
  scopes: readonly string[];
  index?: number;
  state: RuleState;
}
/**
 * Resolve a {@link Text} to a display string: the one place every model text (labels, descriptions, placeholders, option
 * labels, rule messages, help, array and step labels) becomes words. A plain string is the author's own; `{ t, default }`
 * asks `messages.translate` (the app's function) for key `t` in `messages.locale`, and falls back to `default`, then to
 * the key, when there is no function or it has no entry.
 */
export declare function textOf(t: Text | undefined, fallback?: string, messages?: Pick<Translator, "locale" | "translate">): string;
//#endregion