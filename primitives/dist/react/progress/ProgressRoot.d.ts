import { ProgressStatus } from "../../core/progress.js";
import { PartProps } from "../componentProps.js";
import { ProgressRootState } from "./ProgressRootContext.js";
import * as React from "react";
//#region src/react/progress/ProgressRoot.d.ts
export interface ProgressRootProps extends PartProps<"div", ProgressRootState> {
  /** A user-friendly name for `aria-valuenow`, the current value. */
  "aria-valuetext"?: React.AriaAttributes["aria-valuetext"] | undefined;
  /** Options to format the value. */
  format?: Intl.NumberFormatOptions | undefined;
  /** Returns the human-readable text alternative for the current value: by default the formatted value (or `value%`), `indeterminate progress` without a value. @default `progressValueText` */
  getAriaValueText?: ((formattedValue: string | null, value: number | null) => string) | undefined;
  /** The locale `Intl.NumberFormat` formats with. Defaults to the runtime's locale. */
  locale?: Intl.LocalesArgument | undefined;
  /** The maximum value. @default 100 */
  max?: number | undefined;
  /** The minimum value. @default 0 */
  min?: number | undefined;
  /** The current value. The progress is indeterminate when it is `null`. */
  value: number | null;
}
/** Not announced: lets assistive tech treat the bar as having content (Base UI's own workaround). */
/**
 * Groups all parts of the progress bar and provides the task completion status to screen readers.
 * Renders a `<div>` with `role="progressbar"`.
 */
export declare function ProgressRoot(componentProps: ProgressRootProps): React.ReactElement;
export declare namespace ProgressRoot {
  var displayName: string;
}
export declare namespace ProgressRoot {
  type State = ProgressRootState;
  type Props = ProgressRootProps;
}
//#endregion
export type { ProgressRootState };