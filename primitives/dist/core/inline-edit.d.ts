//#region src/core/inline-edit.d.ts
/** One open edit: the value when editing began and the draft being typed. */
export interface InlineEditSession<T> {
  readonly before: T;
  readonly draft: T;
}
export interface InlineEditState<T> {
  /** The open edit, or null while the value is only shown. */
  readonly session: InlineEditSession<T> | null;
  /** The message from `validate` or a failed `onSubmit`; cleared by the next change. */
  readonly error: string | null;
  /** An async `onSubmit` is running; the editor is read-only meanwhile. */
  readonly pending: boolean;
}
/** What the inline-edit reducer reacts to: an edit starting, a draft change, a refusal, and the steps of a submit. */
export type InlineEditEvent<T> = {
  readonly type: "start";
  readonly value: T;
} | {
  readonly type: "change";
  readonly draft: T;
  readonly value: T;
} | {
  readonly type: "invalid";
  readonly error: string;
} | {
  readonly type: "submitStart";
} | {
  readonly type: "submitDone";
} | {
  readonly type: "submitFailed";
  readonly error: string;
} | {
  readonly type: "cancel";
};
/** The idle state: nothing being edited. */
export declare function initialInlineEditState<T>(): InlineEditState<T>;
/** The state after `event` (see file header). Events that make no sense in the current state return it unchanged. */
export declare function inlineEditReducer<T>(state: InlineEditState<T>, event: InlineEditEvent<T>): InlineEditState<T>;
/** What a submit should do, decided before any side effect. */
export type InlineEditSubmitPlan<T> = {
  readonly kind: "invalid";
  readonly error: string;
} | {
  readonly kind: "unchanged";
} | {
  readonly kind: "submit";
  readonly draft: T;
} | {
  readonly kind: "busy";
};
/**
 * Plans a submit of `draft` against `before`: `busy` while one is pending,
 * `invalid` when `validate` returns a message, `unchanged` when the draft equals
 * the value from before editing (by `equals`, default `Object.is`), else `submit`.
 */
export declare function planSubmit<T>(state: InlineEditState<T>, draft: T, before: T, validate?: (draft: T) => string | null | undefined, equals?: (a: T, b: T) => boolean): InlineEditSubmitPlan<T>;
/** Keys on the shown value that start editing: Enter, and F2 as in spreadsheets. */
export declare const INLINE_EDIT_START_KEYS: readonly string[];
/** What a key does in the editor. */
export type InlineEditKeyAction = "submit" | "cancel";
/**
 * The editor's key table: Escape cancels; Enter submits a single-line editor,
 * while a multi-line one keeps Enter for new lines and submits on Ctrl/⌘+Enter.
 * Shift+Enter in a single-line editor still submits (there is no new line to type).
 */
export declare function inlineEditKeyAction(key: string, { multiline, mod }?: {
  readonly multiline?: boolean;
  readonly mod?: boolean;
}): InlineEditKeyAction | null;
/** The message shown for a rejected `onSubmit`: an Error's message, a string as is, else a generic line. */
export declare function submitErrorMessage(reason: unknown, fallback?: string): string;
//#endregion