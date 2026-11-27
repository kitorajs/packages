import { ChoiceLabelPosition, ChoiceLabelProps } from "./choice-label.js";
import { Switch as Switch$1 } from "@kitora/primitives/react";
import * as React from "react";
//#region src/switch.d.ts
/**
 * The movable thumb. `Switch` renders one for you; render your own as the switch's child to put an icon in it
 * (`<Switch><SwitchThumb><MoonIcon /></SwitchThumb></Switch>`), or pass `thumbChildren` to `Switch`. The icon is
 * sized per switch size and coloured like the track when on, the muted foreground when off.
 */
declare function SwitchThumb({ className, children, ...props }: Switch$1.Thumb.Props): import("react/jsx-runtime").JSX.Element;
export interface SwitchProps extends Switch$1.Root.Props, ChoiceLabelProps {
  /** Track and thumb size. `lg` is opt-in; `default` is today's switch. @default "default" */
  size?: "sm" | "default" | "lg";
  /** Where the `label` (and `description`) sit: after the switch (`end`, the default) or before it (`start`, a settings row). @default "end" */
  labelPosition?: ChoiceLabelPosition;
  /** Content of the default thumb (an icon). Ignored when you pass your own `SwitchThumb` as children. */
  thumbChildren?: React.ReactNode;
  /**
   * A change is in flight: a spinner replaces the thumb's content, the switch is `aria-busy` and `data-loading`,
   * and presses (pointer and keyboard) are refused through the change details' `cancel()`, so `onCheckedChange` is
   * not called and an uncontrolled switch keeps its state. It stays focusable (unlike `disabled`) so focus is not lost.
   * @default false
   */
  loading?: boolean;
  /** Your own thumb (`<SwitchThumb>…</SwitchThumb>`); without children the switch renders the default thumb. */
  children?: React.ReactNode;
}
/** An on / off switch: `Switch.Root` from @kitora/primitives as a themed track and thumb in three sizes, with an optional `label` and `description` and a `loading` state. */
declare function Switch({ className, size, label, description, wrapperClassName, labelClassName, descriptionClassName, labelPosition, thumbChildren, loading, onCheckedChange, children, id, ...props }: SwitchProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Switch, SwitchThumb };