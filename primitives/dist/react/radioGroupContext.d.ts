import { FieldValidation } from "./field/context.js";
import { NoneChangeEventDetails } from "./eventDetails.js";
import { RovingGroup } from "./rovingGroup.js";
import "react";
//#region src/react/radioGroupContext.d.ts
/** Inside a `RadioGroup`: its value, setter, roving group and disabled, read-only and required states, for a radio of your own. */
export interface RadioGroupContextValue {
  /** The value of the checked radio; `undefined` or `null` while none is. */
  readonly checkedValue: unknown;
  readonly disabled: boolean;
  readonly readOnly: boolean;
  readonly required: boolean;
  readonly name: string | undefined;
  readonly form: string | undefined;
  /** Check the radio with `value`: reports `onValueChange`, then stores it unless vetoed or controlled. */
  readonly setCheckedValue: (value: unknown, details: NoneChangeEventDetails) => void;
  readonly roving: RovingGroup;
  /** The enclosing Field's validation helpers (inert outside a Field). */
  readonly validation: FieldValidation;
  /** Registers a radio's element as the group's control (the first enabled one), the element a failed submit focuses. */
  readonly registerControlRef: (element: HTMLElement | null, disabled?: boolean) => void;
  /** Registers a radio's hidden input; the group's native constraint is that of the checked one (else the first enabled). */
  readonly registerInputRef: (input: HTMLInputElement | null) => void;
}
/** The enclosing radio group, or `undefined` for a radio outside one. */
export declare function useRadioGroupContext(): RadioGroupContextValue | undefined;
//#endregion