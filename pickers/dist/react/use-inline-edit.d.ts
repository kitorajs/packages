//#region src/react/use-inline-edit.d.ts
/** Controlled (`value`) or uncontrolled (`defaultValue`): one of the two is required, since `T` has no natural empty value. */
export type InlineEditValueOptions<T> = {
  /** The committed value, controlled; a successful submit reports the new one through `onValueChange`. */
  readonly value: T;
  /** The first value when uncontrolled (ignored while `value` is given). */
  readonly defaultValue?: T;
} | {
  /** The committed value, controlled; leave undefined for an uncontrolled edit. */
  readonly value?: undefined;
  /** The first value when uncontrolled. */
  readonly defaultValue: T;
};
/** What `useInlineEdit` takes: the value, controlled or not, and the edit behaviour. */
export type InlineEditOptions<T> = InlineEditValueOptions<T> & InlineEditBehaviourOptions<T>;
/** How a click-to-edit behaves: editing state, submit, cancel, validation. */
export interface InlineEditBehaviourOptions<T> {
  /** Called with the new value after a successful submit. */
  readonly onValueChange?: (value: T) => void;
  /** Controlled editing flag. */
  readonly editing?: boolean;
  /**
   * Whether the editor starts open when uncontrolled.
   * @default false
   */
  readonly defaultEditing?: boolean;
  /** Called when the editor opens or closes, with the new editing state. */
  readonly onEditingChange?: (editing: boolean) => void;
  /** Saves the draft. Return a Promise for async saves; a rejection keeps editing and shows its message. */
  readonly onSubmit?: (value: T) => void | Promise<void>;
  /** Called when an edit is cancelled. */
  readonly onCancel?: () => void;
  /** A message keeps the editor open and is shown as the error; null/undefined lets the submit through. */
  readonly validate?: (draft: T) => string | null | undefined;
  /** Decides "unchanged" (no submit). Default `Object.is`. */
  readonly equals?: (a: T, b: T) => boolean;
  /**
   * Whether editing cannot be started.
   * @default false
   */
  readonly disabled?: boolean;
}
/** What `useInlineEdit` returns: the value, the draft, the edit state and the actions. */
export interface InlineEditApi<T> {
  /** The committed value. */
  readonly value: T;
  /** What the editor shows: the draft while editing, else the value. */
  readonly draft: T;
  /** Whether the editor is open. */
  readonly editing: boolean;
  /** Whether an async `onSubmit` is still running. */
  readonly pending: boolean;
  /** The validation or save error while editing, else null. */
  readonly error: string | null;
  /** Whether editing cannot be started. */
  readonly disabled: boolean;
  /** Opens the editor with the current value. */
  readonly start: () => void;
  /** Replaces the draft (also opens a session if editing was switched on from outside). */
  readonly setDraft: (draft: T) => void;
  /** Validates and saves; resolves true when the editor closed. */
  readonly submit: () => Promise<boolean>;
  /** Drops the draft and closes; the value from before editing stays. */
  readonly cancel: () => void;
}
/** Click-to-edit state (see file header). */
export declare function useInlineEdit<T>(options: InlineEditOptions<T>): InlineEditApi<T>;
//#endregion