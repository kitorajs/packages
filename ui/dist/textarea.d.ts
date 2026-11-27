import * as React from "react";
//#region src/textarea.d.ts
export type TextareaProps = React.ComponentProps<"textarea"> & {
  /** The fewest rows the textarea shows while it grows with its content (`min-height` in `lh` units). Unset keeps the `--dk-textarea-min-h` minimum. */
  minRows?: number;
  /** The most rows it grows to before scrolling (`max-height` in `lh` units). Unset grows without a limit, as before. */
  maxRows?: number;
};
/**
 * A multi-line text field that grows with its content (`field-sizing: content`, with a small script fallback when a row
 * clamp is set and the browser lacks it). Rendered through the primitives' `Field.Control`, so inside a `Field` the label
 * names it, the description and error are announced with it, and it reports focus, change and validity like `Input`
 * (`data-valid` / `data-invalid`, `data-touched`, `data-dirty`, `data-filled`, `data-focused`). Read-only draws the input's
 * muted fill (`data-readonly`).
 */
declare function Textarea({ className, minRows, maxRows, readOnly, style, ref, ...props }: TextareaProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Textarea };