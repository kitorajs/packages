import { ReactNode } from "react";
//#region src/ui/chips.d.ts
export interface ChipProps {
  /** The chip's label. */
  readonly children: ReactNode;
  /** Accessible name of the remove button ("Remove Design"). */
  readonly removeLabel: string;
  /** Called when the × is pressed; without it the chip has no remove button. */
  readonly onRemove?: () => void;
  /** Class names for the chip. */
  readonly className?: string;
}
/** One value as a chip with an × (out of the tab order: Backspace in the input removes the last one). */
export declare function Chip({ children, removeLabel, onRemove, className }: ChipProps): import("react/jsx-runtime").JSX.Element;
//#endregion