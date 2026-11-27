import { ServerIssue } from "./types.js";
import { SubmitErrorJSON } from "./submit-error.js";
//#region src/core/form-state.d.ts
/**
 * Outcome of one server round trip:
 * - `idle` — nothing submitted yet, or an `$intent` (array add/remove) was applied without submitting
 * - `invalid` — server validation failed; `issues` lists the field messages
 * - `success` — the handler ran; `result` is what it returned
 * - `error` / `conflict` — the handler threw; `error` is the SubmitError JSON (its `fields` are also in `issues`)
 */
export declare const FORM_STATE_STATUSES: readonly ["idle", "invalid", "success", "error", "conflict"];
/** Outcome of one server round trip (see {@link FORM_STATE_STATUSES} for what each means). */
export type FormStateStatus = (typeof FORM_STATE_STATUSES)[number];
/** Decoded posted values: untyped by nature (a post is not validated yet), narrowed by the definition only on success. */
export type PostedValues = Record<string, unknown>;
/** `R` is what the handler returns on success. */
export interface FormState<R = unknown> {
  /** Outcome of the round trip. */
  status: FormStateStatus;
  /** The values as posted and decoded (files stripped) — a no-JS re-render keeps what the user typed. */
  values: PostedValues;
  /** Field (and form-level, path `""`) messages, H10-shaped: the client's `setServerErrors` accepts them. */
  issues: ServerIssue[];
  /** What the handler returned, on `success`. */
  result?: R;
  /** The thrown SubmitError as JSON, on `error` or `conflict`. */
  error?: SubmitErrorJSON;
}
/**
 * The state before any submit: `useActionState(action, initialFormState())`.
 * `R` defaults to `never` so the initial state fits an action of any result type.
 */
export declare function initialFormState<R = never>(values?: PostedValues): FormState<R>;
/** Structural check for a {@link FormState} (a value read back from an untyped boundary). */
export declare function isFormState(x: unknown): x is FormState;
/** The posted key carrying an intent (reserved: never decoded as a value). */
export declare const INTENT_KEY = "$intent";
/** Intents a button may carry. Canonical list. */
export declare const INTENT_ACTIONS: readonly ["append", "remove"];
/** An array action a no-JS button can post: `append` or `remove` (see {@link INTENT_ACTIONS}). */
export type IntentAction = (typeof INTENT_ACTIONS)[number];
/** Separates the action from its target in an intent value (`append:items`). */
export declare const INTENT_SEPARATOR = ":";
/** A parsed intent. `path` is the array (append) or the row (remove: `items.2`). */
export interface Intent {
  action: IntentAction;
  path: string;
}
/** The intent value a button posts. */
export declare function intentValue(action: IntentAction, path: string): string;
/** Parse an intent value; `undefined` when malformed or unknown (ignored, never thrown). */
export declare function parseIntent(raw: string): Intent | undefined;
//#endregion