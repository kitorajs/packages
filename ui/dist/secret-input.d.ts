import { MASKING_MODES, MaskingMode, PasswordInputInputProps, supportsTextMasking } from "./password-input.js";
import * as React from "react";
//#region src/secret-input.d.ts
/**
 * The attributes that tell the browser and password managers that a masked input is not a credential, so none of them
 * offers to fill or save it, or opens a pop-up over it when text is pasted. Each manager reads its own hint:
 *
 * - `autoComplete: 'off'`: the standard token; the browsers' own managers (Chrome, Edge, Safari, Firefox) and most extensions.
 * - `data-1p-ignore`: 1Password.
 * - `data-lpignore`: LastPass.
 * - `data-bwignore`: Bitwarden.
 * - `data-form-type: 'other'`: Dashlane (its field classifier: "other" is neither a login nor a sign-up field).
 *
 * Spread it on any input that takes a secret which is not the user's own password (a token, a key, a backup code).
 */
export declare const NOT_A_CREDENTIAL_ATTRS: {
  readonly autoComplete: "off";
  readonly 'data-1p-ignore': "";
  readonly 'data-lpignore': "true";
  readonly 'data-bwignore': "";
  readonly 'data-form-type': "other";
};
/** A secret is typed exactly: no spell check (and no red squiggles over a token), no autocorrect, no capitalisation. */
export declare const VERBATIM_INPUT_ATTRS: {
  readonly spellCheck: false;
  readonly autoCorrect: "off";
  readonly autoCapitalize: "off";
};
/** Every word the secret input shows or announces (English defaults). Pass any subset through `labels`. */
export declare const SECRET_INPUT_LABELS: {
  /** The eye's name while the value is masked (a toggle button is named for what a press does). */
  readonly show: "Show value";
  /** The eye's name while the value is shown. */
  readonly hide: "Hide value";
  /** The paste button's name. */
  readonly paste: "Paste from clipboard";
  /** Said in place when the browser refuses to let the page read the clipboard. */
  readonly pasteRefused: "The browser did not allow reading the clipboard. Paste with Ctrl+V (⌘V on a Mac) instead.";
  /** Said in place when the clipboard holds no text. */
  readonly pasteEmpty: "The clipboard holds no text to paste.";
  /** Part of the input's description while the `text` masking hides the value: a screen reader is not told it is protected. */
  readonly maskingHint: "Hidden on screen only. A screen reader can read this value aloud.";
};
/** The secret input's words, one per key of {@link SECRET_INPUT_LABELS}. */
export type SecretInputLabels = { [K in keyof typeof SECRET_INPUT_LABELS]: string; };
/** Reads the clipboard's text for the paste button; rejects when it is refused or unavailable. */
export type ClipboardReader = () => Promise<string>;
/** The default reader: the async Clipboard API. Rejects when the API is missing (an insecure origin, SSR) or the browser refuses. */
export declare const readClipboardText: ClipboardReader;
/** What the last paste press found: nothing to say, the browser refused, or the clipboard held no text. */
export type SecretPasteState = 'idle' | 'refused' | 'empty';
export interface SecretInputProps extends Omit<PasswordInputInputProps, 'value' | 'defaultValue' | 'textMaskingHint'> {
  /**
   * How the value is hidden while the eye is off. `password` (a password input, announced as protected by screen readers)
   * suits most apps. `text` is a text input masked with CSS: no browser's own password manager or extension takes it for a
   * credential (pick it when a browser keeps offering to save tokens), but a screen reader can read the value aloud (the
   * input's description says so, {@link SECRET_INPUT_LABELS} `maskingHint`). Where the browser cannot mask a text input it
   * falls back to `password` at run time. Copy, cut and drag are blocked while hidden in both modes.
   * @default "password"
   */
  masking?: MaskingMode;
  /** The value (controlled). Typing still calls `onChange`; every change, a paste included, calls `onValueChange`. */
  value?: string;
  /** The starting value when uncontrolled. */
  defaultValue?: string;
  /** Told the new value on every change: typing, a native paste, and the paste button. */
  onValueChange?: (value: string) => void;
  /**
   * Shows a paste button beside the eye: it reads the clipboard through `readClipboard`, replaces the value with the text
   * (leading and trailing white space removed: a copied token often ends in a line break) and says in place when the browser
   * refuses or the clipboard is empty.
   * @default false
   */
  pasteButton?: boolean;
  /** How the paste button reads the clipboard (a native bridge, a test double). @default readClipboardText */
  readClipboard?: ClipboardReader;
  /** Whether the value is shown as text (controlled reveal). */
  revealed?: boolean;
  /** The starting reveal state when uncontrolled. @default false */
  defaultRevealed?: boolean;
  /** Told the new reveal state whenever the eye is pressed. */
  onRevealedChange?: (revealed: boolean) => void;
  /** Replaces the eye icon; told whether the value is shown. */
  renderToggleIcon?: (revealed: boolean) => React.ReactNode;
  /** Translations of the words (default {@link SECRET_INPUT_LABELS}). */
  labels?: Partial<SecretInputLabels>;
  /** Classes for the paste message under the input. */
  messageClassName?: string;
}
/**
 * The `SecretInput` props an app sets once (`UIDefaultsProvider secretInput`): how values are masked, the paste button,
 * the eye's icon and every word (`labels` merges with the use's own). A form's `SecretField` passes its own masking only
 * when the field or its `FieldConfigProvider` sets one, so this default reaches forms too.
 */
export type SecretInputDefaults = Partial<Pick<SecretInputProps, 'masking' | 'pasteButton' | 'renderToggleIcon' | 'labels'>>;
/**
 * A masked input for a secret that is not a login password: an API token, an app secret, a signing key. Masked with the
 * show / hide eye (the password input's own parts), never presented to password managers as a credential
 * ({@link NOT_A_CREDENTIAL_ATTRS}), typed verbatim ({@link VERBATIM_INPUT_ATTRS}), with no strength meter, and an optional
 * paste button. For the user's own login password use `PasswordInput`. `className` and `ref` go to the input; the
 * caller's attributes win over the defaults.
 */
export declare const SecretInput: React.ForwardRefExoticComponent<Omit<SecretInputProps, "ref"> & React.RefAttributes<HTMLInputElement>>;
//#endregion
export { MASKING_MODES, type MaskingMode, supportsTextMasking };