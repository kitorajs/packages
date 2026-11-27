//#region src/dom/card-input.d.ts
/** Attributes for a card-number input that never persists its value. */
export declare const CARD_NUMBER_ATTRS: {
  readonly autoComplete: "cc-number";
  readonly inputMode: "numeric";
  readonly spellCheck: false;
  readonly autoCorrect: "off";
  readonly autoCapitalize: "off";
};
/** Attributes for a card expiry input: browser autofill as `cc-exp`, a numeric keypad, no spell check. */
export declare const CARD_EXPIRY_ATTRS: {
  readonly autoComplete: "cc-exp";
  readonly inputMode: "numeric";
  readonly spellCheck: false;
};
/** Attributes for a card security-code input: browser autofill as `cc-csc`, a numeric keypad, no spell check. */
export declare const CARD_CVC_ATTRS: {
  readonly autoComplete: "cc-csc";
  readonly inputMode: "numeric";
  readonly spellCheck: false;
};
/** How many digits sit before `position` in `value`. */
export declare function digitsBefore(value: string, position: number): number;
/** The index in `formatted` just after its `count`-th digit. */
export declare function positionAfterDigits(formatted: string, count: number): number;
/**
 * Reformat an input in place with `format` and restore the caret after the
 * same digit. Returns the formatted value for the caller's state.
 */
export declare function reformatInput(input: HTMLInputElement, format: (raw: string) => string): string;
//#endregion