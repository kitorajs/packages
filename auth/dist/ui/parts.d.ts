import { ComponentProps, ReactNode } from "react";
import { LabelSlotProps } from "@kitora/form/fields";
import { ButtonProps } from "@kitora/ui/button";
//#region src/ui/parts.d.ts
/** The card frame of an auth screen; holds the logo, header, body and footer. */
declare function CardRoot({ className, ...props }: ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The card's logo slot, above the header. */
declare function CardLogo({ className, ...props }: ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The card's header, holding the title and description. */
declare function CardHeader({ className, ...props }: ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The card's heading, rendered as an `<h1>`. */
declare function CardTitle({ className, children, ...props }: ComponentProps<"h1">): import("react/jsx-runtime").JSX.Element;
/** The muted line under the card's title. */
declare function CardDescription({ className, ...props }: ComponentProps<"p">): import("react/jsx-runtime").JSX.Element;
/** The card's main content: the form fields and buttons. */
declare function CardBody({ className, ...props }: ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The card's footer, for links such as "Don't have an account? Sign up". */
declare function CardFooter({ className, ...props }: ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** `<AuthCard.Root>` and its parts. */
export declare const AuthCard: {
  Root: typeof CardRoot;
  Logo: typeof CardLogo;
  Header: typeof CardHeader;
  Title: typeof CardTitle;
  Description: typeof CardDescription;
  Body: typeof CardBody;
  Footer: typeof CardFooter;
};
interface FieldIds {
  readonly id: string;
  readonly hintId: string;
  readonly errorId: string;
  readonly invalid: boolean;
}
/** The ids and invalid flag of the enclosing `<AuthField>`; spread `fieldControlProps()` on a custom control. */
export declare function useAuthField(): FieldIds | null;
/** aria wiring for the control inside an `<AuthField>`. */
export declare function fieldControlProps(field: FieldIds | null): {
  id?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};
export interface AuthFieldProps extends LabelSlotProps {
  /** The field's label. */
  readonly label: ReactNode;
  /** At the far end of the label's line ("Forgot password?"), after `labelEnd`. */
  readonly aside?: ReactNode;
  /** The field's name, handed to a `renderHelp` hook. @default the control's id */
  readonly name?: string;
  /** Help text under the control, hidden while there is an error. */
  readonly hint?: ReactNode;
  /** The error under the control; marks the field invalid when set. */
  readonly error?: ReactNode;
  /** The control's id; generated when omitted. */
  readonly id?: string;
  /** Classes for the field's outer element. */
  readonly className?: string;
  /** Classes for the label, the label row, the hint and the error. */
  readonly classNames?: {
    readonly label?: string;
    readonly labelRow?: string;
    readonly hint?: string;
    readonly error?: string;
  };
  /** The control, usually an `AuthInput` or `AuthPasswordInput`. */
  readonly children: ReactNode;
}
/**
 * A label, the control, then the hint or the error, with ids wired for screen readers. The label's line takes the form
 * kit's slots: `help` (data, drawn as a "?" right after the label, or inline in place of the hint, through the same
 * field / form / app hooks as the form kit's fields), `labelAddon` beside the label and `labelEnd` at the far end, all
 * outside the `<label>`, so the control's name stays the label alone.
 */
export declare function AuthField({ label, aside, hint, error, id, name, className, classNames, children, ...slots }: AuthFieldProps): import("react/jsx-runtime").JSX.Element;
/** `@kitora/ui`'s `Input`, compact (13px) and wired to the enclosing field. */
export declare function AuthInput({ className, ...props }: ComponentProps<"input">): import("react/jsx-runtime").JSX.Element;
declare const TONE_CLASS: {
  readonly error: "border-destructive/30 bg-destructive/8 text-destructive";
  readonly success: "border-emerald-500/30 bg-emerald-500/8 text-emerald-700 dark:text-emerald-400";
  readonly info: "border-border bg-muted/60 text-foreground";
};
/** The look of an `AuthMessage`: `error`, `success` or `info`. */
export type AuthMessageTone = keyof typeof TONE_CLASS;
/** An inline banner. Errors are announced (`role="alert"`), others politely. */
export declare function AuthMessage({ tone, className, children, ...props }: ComponentProps<"div"> & {
  /**
   * The banner's look; `error` is announced as an alert, the others politely.
   * @default "error"
   */
  readonly tone?: AuthMessageTone;
}): import("react/jsx-runtime").JSX.Element;
/** A submit button that shows a spinner and `pendingLabel` while `pending`. */
export declare function SubmitButton({ pending, pendingLabel, children, className, ...props }: ButtonProps & {
  /** Whether the submit is in flight: shows a spinner and blocks clicks. */
  readonly pending?: boolean;
  /** The text beside the spinner while pending; the children when omitted. */
  readonly pendingLabel?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** "──── or ────". */
export declare function AuthDivider({ children, className }: {
  /**
   * The text between the lines.
   * @default "or"
   */
  readonly children?: ReactNode;
  /** Classes for the divider. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/**
 * A text-style button for inline actions ("Resend", "Use a backup code"): @kitora/ui's `Link` drawn as a
 * `<button>`, so it has the link's colour, hover underline and disabled look and keeps button semantics.
 */
export declare function LinkButton({ className, type, children, ...props }: ComponentProps<"button">): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};