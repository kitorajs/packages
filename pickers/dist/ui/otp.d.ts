import { OtpInputApi, UseOtpInputOptions } from "../react/use-otp.js";
import "../react/index.js";
import { ComponentProps, ReactNode } from "react";
import { OTPFieldSize } from "@kitora/ui/otp-field";
//#region src/ui/otp.d.ts
/** The enclosing `<OtpInput.Root>`'s api (value, slots, focus, clear). */
export declare function useOtpContext(): OtpInputApi;
/** The box sizes: ui's (`md` is the `otp` slot's box, `sm` / `lg` are 0.8× / 1.2× of it). */
export type OtpSize = OTPFieldSize;
/** Posting with a plain `<form>` (passed to ui's `OTPFieldRoot`): `name` posts the code, `form` from outside the form, `required` refuses an incomplete code. */
interface OtpFormProps {
  /** Posts the code under this name with a surrounding `<form>`. */
  readonly name?: string;
  /** The id of the `<form>` the code posts into, for a field outside that form element. */
  readonly form?: string;
  /** Whether the form refuses to submit an incomplete code. */
  readonly required?: boolean;
  /** The id of the root element. */
  readonly id?: string;
}
interface RootProps extends UseOtpInputOptions, OtpFormProps {
  /** Extra classes for the root element. */
  readonly className?: string;
  /** The groups, slots and separators, or a function of the api (value, slots, focus, clear) that returns them. */
  readonly children: ReactNode | ((api: OtpInputApi) => ReactNode);
}
/** The one-time-code root: owns the code (see `useOtpInput`), posts it with a form and gives its api to the slots. */
declare function Root({ className, children, name, form, required, id, ...options }: RootProps): import("react/jsx-runtime").JSX.Element;
/** A run of slots drawn as one group; put a `Separator` between groups. */
declare function Group(props: ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** One character box of the code; give each slot its position with `index`. */
declare function Slot({ index, size, className }: {
  /** The slot's position in the code, from 0. */
  readonly index: number;
  /**
   * The box size.
   * @default "md"
   */
  readonly size?: OtpSize;
  /** Extra classes for the box. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The divider between two groups of slots, hidden from screen readers. */
declare function Separator({ className }: {
  /** Extra classes for the divider. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** `<OtpInput.Root>` and its parts. */
export declare const OtpInput: {
  Root: typeof Root;
  Group: typeof Group;
  Slot: typeof Slot;
  Separator: typeof Separator;
};
export interface OtpFieldProps extends UseOtpInputOptions, OtpFormProps {
  /** Insert a separator after this many slots (3 for "123–456"). Default: half of `length` when even, none otherwise. */
  readonly groupSize?: number | null;
  /** The size of every box; `md` when unset. */
  readonly size?: OtpSize;
  /** Extra classes for the root element. */
  readonly className?: string;
  /** Extra classes for every slot, separator and group. */
  readonly classNames?: {
    readonly slot?: string;
    readonly separator?: string;
    readonly group?: string;
  };
}
/** The preset: N slots, grouped (the same groups and boxes as ui's `OTPField`, from this kit's parts). */
export declare function OtpField({ groupSize, size, className, classNames, ...options }: OtpFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};