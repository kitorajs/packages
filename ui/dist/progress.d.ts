import { Progress as Progress$1 } from "@kitora/primitives/react";
//#region src/progress.d.ts
/**
 * A progress bar: `Progress.Root` from @kitora/primitives with the track and bar drawn after its children (put a
 * `ProgressLabel` and `ProgressValue` inside). `value={null}` draws an indeterminate sweep.
 */
declare function Progress({ className, children, value, ...props }: Progress$1.Root.Props): import("react/jsx-runtime").JSX.Element;
/**
 * The bare progress root, with no track drawn for you: compose your own
 * `ProgressTrack` / `ProgressIndicator` (a buffer bar, per-tone fills, a ref on the bar) inside
 * it. `Progress` is this root plus the default track; kits that need more build on this one.
 */
declare function ProgressRoot({ className, ...props }: Progress$1.Root.Props): import("react/jsx-runtime").JSX.Element;
/** The rounded track the bar fills; goes in `ProgressRoot` around `ProgressIndicator`. */
declare function ProgressTrack({ className, ...props }: Progress$1.Track.Props): import("react/jsx-runtime").JSX.Element;
/** The filled bar inside `ProgressTrack`: as wide as the value, or a looping 40% sweep while indeterminate. */
declare function ProgressIndicator({ className, ...props }: Progress$1.Indicator.Props): import("react/jsx-runtime").JSX.Element;
/** The visible name of the bar, in medium weight; it labels the progressbar. */
declare function ProgressLabel({ className, ...props }: Progress$1.Label.Props): import("react/jsx-runtime").JSX.Element;
/** The formatted value as text, pushed to the end of the row in muted tabular figures. */
declare function ProgressValue({ className, ...props }: Progress$1.Value.Props): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Progress, ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack, ProgressValue };