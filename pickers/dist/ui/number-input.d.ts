import { NumberFieldOptions, NumberFieldState } from "../react/use-number-field.js";
import "../react/index.js";
import { ReactNode } from "react";
import { NumberFieldControlInputProps } from "@kitora/ui/number-field";
//#region src/ui/number-input.d.ts
/** Every styled part, for `classNames`. */
export type NumberInputPart = "root" | "group" | "input" | "increment" | "decrement";
/** One extra class per part, merged after the part's own classes. */
export type NumberInputClassNames = Partial<Readonly<Record<NumberInputPart, string>>>;
interface NumberInputContextValue {
  readonly classNames: NumberInputClassNames;
  readonly labelProps: {
    readonly "aria-label"?: string;
    readonly "aria-labelledby"?: string;
    readonly "aria-describedby"?: string;
  };
}
/** The state and ids from the nearest `NumberInput.Root`; throws outside one so a misplaced part fails loudly. */
export declare function useNumberInputContext(): NumberInputContextValue & {
  readonly field: NumberFieldState;
  readonly inputId: string | undefined;
};
export interface NumberInputRootProps extends NumberFieldOptions {
  /** The input's id (default generated). */
  readonly id?: string;
  /** Submits the raw number (not the formatted text) under this name in a native form. */
  readonly name?: string;
  /** Extra classes for the root element. */
  readonly className?: string;
  /** One class per part (merged after the part's own classes). */
  readonly classNames?: NumberInputClassNames;
  /** Accessible name of the input when no visible label names it. */
  readonly "aria-label"?: string;
  /** Id of the element whose text names the input. */
  readonly "aria-labelledby"?: string;
  /** Id of the help or error text read with the input. */
  readonly "aria-describedby"?: string;
  /** The parts (`NumberInput.Group` with `Input`, `Increment`, `Decrement`) and any label or help around them. */
  readonly children: ReactNode;
}
/** Owns the number state (the primitives' NumberField, see file header) and provides it to the parts. */
declare function NumberInputRoot({ id, name, className, classNames, children, "aria-label": ariaLabel, "aria-labelledby": labelledBy, "aria-describedby": describedBy, ...options }: NumberInputRootProps): import("react/jsx-runtime").JSX.Element;
/** The bordered shell around the input and the steppers. */
declare function NumberInputGroup({ className, children }: {
  readonly className?: string;
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Props of `NumberInput.Input` (and the preset's `inputProps`): ui's input props, with extra handlers that run after the field's own. */
export type NumberInputInputProps = NumberFieldControlInputProps;
/**
 * The spinbutton input. Extra handlers (`onChange`, `onKeyDown`, `onBlur`) run
 * after the field's own, so a host sees the committed value; a `ref` is merged
 * with the field's own; `autoComplete` defaults to "off".
 */
declare function NumberInputInput({ className, onChange, onKeyDown, onBlur, ...rest }: NumberInputInputProps): import("react/jsx-runtime").JSX.Element;
interface StepperProps {
  readonly className?: string;
  /** Accessible name; default "Increase" / "Decrease". */
  readonly "aria-label"?: string;
  /** Button content; default a plus / minus icon. */
  readonly children?: ReactNode;
}
/** Steps up. */
declare function NumberInputIncrement({ className, children, "aria-label": ariaLabel }: StepperProps): import("react/jsx-runtime").JSX.Element;
/** Steps down. */
declare function NumberInputDecrement({ className, children, "aria-label": ariaLabel }: StepperProps): import("react/jsx-runtime").JSX.Element;
export interface NumberInputProps extends Omit<NumberInputRootProps, "children"> {
  /** Placeholder for the input while it is empty. */
  readonly placeholder?: string;
  /**
   * Whether to show the − / + steppers.
   * @default true
   */
  readonly steppers?: boolean;
  /** Props for the input (extra handlers, autoFocus…). */
  readonly inputProps?: NumberInputInputProps;
}
/** The ready-made number field: ui's `NumberFieldControl` preset in this kit's look, with its catalog's stepper names. */
declare function NumberInputPreset({ placeholder, steppers, inputProps, classNames, className, ...root }: NumberInputProps): import("react/jsx-runtime").JSX.Element;
/** The number field (see file header), plus its parts for composing your own. */
export declare const NumberInput: typeof NumberInputPreset & {
  Root: typeof NumberInputRoot;
  Group: typeof NumberInputGroup;
  Input: typeof NumberInputInput;
  Increment: typeof NumberInputIncrement;
  Decrement: typeof NumberInputDecrement;
};
//#endregion
export {};