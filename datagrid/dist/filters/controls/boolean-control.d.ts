import { ControlProps } from "./types.js";
//#region src/filters/controls/boolean-control.d.ts
interface BooleanControlProps extends ControlProps<boolean | undefined> {
  /**
   * Label of the true option.
   * @default "True"
   */
  trueLabel?: string;
  /**
   * Label of the false option.
   * @default "False"
   */
  falseLabel?: string;
}
/**
 * Vertical-list True/False picker — same nav pattern as Select/MultiSelect
 * for uniform ↑/↓ + Enter behaviour.
 *
 * Hotkeys: T/Y → True, F/N → False (commit immediately).
 */
export declare function BooleanControl({ value, onChange, onCommit, trueLabel, falseLabel }: BooleanControlProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};