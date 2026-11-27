import { KeyboardEvent } from "react";
//#region src/react/use-reveal.d.ts
/** Options for {@link usePasswordReveal}: controlled or uncontrolled reveal state. */
export interface UsePasswordRevealOptions {
  readonly revealed?: boolean;
  readonly defaultRevealed?: boolean;
  readonly onRevealedChange?: (revealed: boolean) => void;
}
/** Reveal and Caps Lock state for a password input, with prop getters for the input and its toggle. */
export interface PasswordRevealApi {
  readonly revealed: boolean;
  readonly capsLock: boolean;
  readonly setRevealed: (revealed: boolean) => void;
  /** Spread on the `<input>`: its type, and key handlers that track Caps Lock (yours still run). */
  readonly getInputProps: (handlers?: {
    readonly onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
    readonly onKeyUp?: (e: KeyboardEvent<HTMLInputElement>) => void;
  }) => {
    readonly type: "text" | "password";
    readonly onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
    readonly onKeyUp: (e: KeyboardEvent<HTMLInputElement>) => void;
  };
  /** Spread on the toggle `<button>`. */
  readonly getToggleProps: () => {
    readonly type: "button";
    readonly "aria-pressed": boolean;
    readonly "aria-label": string;
    readonly "data-revealed": "" | undefined;
    readonly onClick: () => void;
  };
}
/** Show/hide and Caps Lock tracking for any password input, as prop getters for the `<input>` and its toggle button. */
export declare function usePasswordReveal(options?: UsePasswordRevealOptions): PasswordRevealApi;
//#endregion