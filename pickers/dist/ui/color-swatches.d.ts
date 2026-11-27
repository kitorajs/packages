//#region src/ui/color-swatches.d.ts
/** A preset with a human name (read to screen readers instead of the hex). */
export interface ColorSwatchOption {
  readonly value: string;
  readonly label?: string;
}
/** A neutral default palette: Tailwind's 500 shades plus black, white and grey. */
export declare const DEFAULT_COLOR_SWATCHES: readonly ColorSwatchOption[];
export interface ColorSwatchesProps {
  /**
   * Hex strings or `{ value, label }`; unparseable entries are skipped. The default is {@link DEFAULT_COLOR_SWATCHES}.
   * @default [{ value: "#000000", label: "Black" }, { value: "#71717a", label: "Grey" }, { value: "#ffffff", label: "White" }, { value: "#ef4444", label: "Red" }, { value: "#f97316", label: "Orange" }, { value: "#eab308", label: "Yellow" }, { value: "#22c55e", label: "Green" }, { value: "#14b8a6", label: "Teal" }, { value: "#0ea5e9", label: "Sky" }, { value: "#3b82f6", label: "Blue" }, { value: "#8b5cf6", label: "Violet" }, { value: "#ec4899", label: "Pink" }]
   */
  readonly swatches?: readonly (string | ColorSwatchOption)[];
  /** The current colour; the matching swatch shows pressed. */
  readonly value: string | null;
  /** Called when a swatch is picked, with its canonical lowercase hex. */
  readonly onChange: (value: string) => void;
  /**
   * Swatches per row (also the Up/Down step).
   * @default 8
   */
  readonly columns?: number;
  /** Accessible name of the group. Default "Swatches". */
  readonly label?: string;
  /** Whether every swatch is disabled. */
  readonly disabled?: boolean;
  /** Extra classes for the grid element. */
  readonly className?: string;
}
/** Preset colour grid with roving focus and toggle-button semantics; picking emits the swatch's canonical hex. */
export declare function ColorSwatches({ swatches, value, onChange, columns, label: labelProp, disabled, className }: ColorSwatchesProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion