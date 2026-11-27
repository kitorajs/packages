//#region src/aspect-ratio.d.ts
/** A ratio as a number (`16 / 9`, `1.5`) or a `"width/height"` string (`"16/9"`, `"4 / 3"`). */
type AspectRatioValue = number | `${number}/${number}` | `${number} / ${number}`;
/**
 * The CSS `aspect-ratio` value for `ratio`: a number passes through, a `"w/h"` string is checked and normalised to
 * `w / h`. Anything unreadable (zero, negative, not a number) falls back to a square, so a bad prop never collapses
 * the box to zero height.
 */
declare function aspectRatioValue(ratio: AspectRatioValue | undefined): string | number;
/** A box that keeps a width-to-height ratio as its width changes; its children fill it. */
declare function AspectRatio({ ratio, className, style, ...props }: React.ComponentProps<"div"> & {
  /** Width over height; the default is a square. @default 1 */
  ratio?: AspectRatioValue;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export { AspectRatio, type AspectRatioValue, aspectRatioValue };