import { ReactNode } from "react";
//#region src/ui/alerts.d.ts
/** The tones a banner or inline alert can take; each picks its colours, icon and role (`alert` for warning and error, else `status`). */
export declare const FEEDBACK_TONES: readonly ["info", "success", "warning", "error"];
/** One of {@link FEEDBACK_TONES}. */
export type FeedbackTone = (typeof FEEDBACK_TONES)[number];
/** A class per part of a banner or inline alert. */
export interface AlertClassNames {
  readonly root?: string;
  readonly icon?: string;
  readonly title?: string;
  readonly content?: string;
  readonly actions?: string;
  readonly dismiss?: string;
}
/** Open state shared by both: controlled (`open`) or uncontrolled (`defaultOpen`), and the dismiss button. */
interface Dismissable {
  /** Shows a close button; fires after the alert closes (uncontrolled) or asks the host to close it. */
  readonly onDismiss?: () => void;
  /** Shows the close button without an `onDismiss`. */
  readonly dismissible?: boolean;
  /** Whether the alert is shown. Pass it to control the open state. */
  readonly open?: boolean;
  /**
   * Whether the alert is shown at first when `open` is not controlled.
   * @default true
   */
  readonly defaultOpen?: boolean;
  /** Called when the alert opens or closes, with the new open state. */
  readonly onOpenChange?: (open: boolean) => void;
  /**
   * Accessible name of the close button.
   * @default "Dismiss"
   */
  readonly dismissLabel?: string;
}
export interface BannerProps extends Dismissable {
  /**
   * The tone: its colours, icon and role.
   * @default "info"
   */
  readonly tone?: FeedbackTone;
  /**
   * `solid` for system-wide notices (an outage), `soft` for a page-level one.
   * @default "soft"
   */
  readonly variant?: "soft" | "solid";
  /** The message. */
  readonly children: ReactNode;
  /** Buttons or links on the right. */
  readonly actions?: ReactNode;
  /** Replaces the tone icon; `false` hides it. */
  readonly icon?: ReactNode | false;
  /** Classes on the root, merged after the tone's. */
  readonly className?: string;
  /**
   * A class per part (root, icon, content, actions, dismiss).
   * @default {}
   */
  readonly classNames?: AlertClassNames;
}
/** A full-width notice strip along the top of a page or app: an icon, a one-line message, actions and an optional close button. */
export declare function Banner({ tone, variant, children, actions, icon, className, classNames, dismissLabel, ...dismissable }: BannerProps): import("react/jsx-runtime").JSX.Element | null;
/** The fill of an inline alert: `soft` a tinted box (the default), `solid` the tone's full colour, `outline` the tone's edge on no fill. */
export declare const INLINE_ALERT_VARIANTS: readonly ["soft", "solid", "outline"];
/** One of {@link INLINE_ALERT_VARIANTS}. */
export type InlineAlertVariant = (typeof INLINE_ALERT_VARIANTS)[number];
/** What every InlineAlert part reads from its root. */
export interface InlineAlertContextValue {
  readonly tone: FeedbackTone;
  readonly variant: InlineAlertVariant;
  readonly compact: boolean;
  readonly classNames: AlertClassNames;
  readonly dismissLabel: string;
  /** Closes the alert (uncontrolled) or asks the host to (`onOpenChange(false)`), then calls `onDismiss`. */
  readonly dismiss: () => void;
}
/** The inline alert a part is inside; parts throw outside `InlineAlert.Root`, where they have no tone to draw. */
export declare function useInlineAlert(): InlineAlertContextValue;
export interface InlineAlertRootProps extends Omit<Dismissable, "dismissible"> {
  /**
   * The tone: its colours, icon and role.
   * @default "info"
   */
  readonly tone?: FeedbackTone;
  /**
   * `soft`, `solid` or `outline`.
   * @default "soft"
   */
  readonly variant?: InlineAlertVariant;
  /**
   * One line with no title block: for a form's top or a table's footer.
   * @default false
   */
  readonly compact?: boolean;
  /** Overrides the role the tone picks (`alert` for warning and error, else `status`). */
  readonly role?: string;
  /** Classes on the alert box, merged after the tone's. */
  readonly className?: string;
  /**
   * A class per part, read by every part inside.
   * @default {}
   */
  readonly classNames?: AlertClassNames;
  /** The parts: `InlineAlert.Icon`, `.Title`, `.Content`, `.Actions`, `.Dismiss` or your own markup. */
  readonly children?: ReactNode;
}
declare function Root({ tone, variant, compact, role, className, classNames, dismissLabel, children, ...dismissable }: InlineAlertRootProps): import("react/jsx-runtime").JSX.Element | null;
/** The tone glyph; `icon` replaces it, `false` hides it. Toned except on the solid variant, which is all one colour. */
declare function Icon({ icon, className }: {
  readonly icon?: ReactNode | false;
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
declare function Title({ className, children }: {
  readonly className?: string;
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The message. After a `Title` it is the smaller, softer second line (a sibling rule, so a composed alert gets it without telling the part). */
declare function Content({ className, children }: {
  readonly className?: string;
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** A row of buttons or links: under the message, or (compact) at the end of the line. */
declare function Actions({ className, children }: {
  readonly className?: string;
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The close button; `label` names it (default the root's `dismissLabel`). */
declare function Dismiss({ className, label }: {
  readonly className?: string;
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface InlineAlertProps extends InlineAlertRootProps {
  /** The bold first line; omitted, the message stands alone. */
  readonly title?: ReactNode;
  /** Buttons or links: under the message, or at the end of the line when `compact`. */
  readonly actions?: ReactNode;
  /** Replaces the tone icon; `false` hides it. */
  readonly icon?: ReactNode | false;
  /** Shows the close button without an `onDismiss`. */
  readonly dismissible?: boolean;
}
/** The preset: icon, title, message, actions and the close button, built only from the `InlineAlert.*` parts. */
declare function InlineAlertPreset({ title, children, actions, icon, dismissible, compact, ...root }: InlineAlertProps): import("react/jsx-runtime").JSX.Element;
/** `<InlineAlert>` is the preset; `InlineAlert.Root`, `.Icon`, `.Title`, `.Content`, `.Actions` and `.Dismiss` are the parts it is built from. */
export declare const InlineAlert: typeof InlineAlertPreset & {
  Root: typeof Root;
  Icon: typeof Icon;
  Title: typeof Title;
  Content: typeof Content;
  Actions: typeof Actions;
  Dismiss: typeof Dismiss;
};
//#endregion
export {};