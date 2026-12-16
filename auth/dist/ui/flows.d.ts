import { AuthUser, MfaChallenge, MfaMethod, OAuthProvider } from "../core/model.js";
import { AuthAdapter } from "../core/adapter.js";
import { AuthFlowState } from "../core/flow.js";
import { PasswordPolicy, StrengthEstimator } from "../core/password.js";
import "../core/index.js";
import { AuthFields, AuthHelpDisplay } from "./field-settings.js";
import { ReactNode } from "react";
import { RenderHelp } from "@kitora/form/react";
//#region src/ui/flows.d.ts
/** Slots every screen accepts: replace the heading, add a logo, change the footer, restyle the card. */
export interface ScreenSlots {
  /** A logo above the heading. */
  readonly logo?: ReactNode;
  /** Replaces the screen's heading. */
  readonly title?: ReactNode;
  /** Replaces the line under the heading. */
  readonly description?: ReactNode;
  /** Replaces the default footer; `null` hides it. */
  readonly footer?: ReactNode;
  /** Classes for the card frame. */
  readonly className?: string;
  /** Per-part classes for the card frame. */
  readonly classNames?: ScreenClassNames;
  /** Drop the card frame (border, padding) to place the screen in your own layout. */
  readonly bare?: boolean;
  /** Focus the first control on mount, as a standalone auth page should. Default true; turn off when the screen sits inside a longer page. */
  readonly autoFocus?: boolean;
  /** Draws the help of every field on this screen yourself (a field's own `renderHelp` in `fields` wins). */
  readonly renderHelp?: RenderHelp;
  /** Where the help of every field on this screen shows: `popover` (a "?" beside the label) or `inline` (under the field). */
  readonly helpDisplay?: AuthHelpDisplay;
}
/** Classes for each part of a screen's card: logo, header, title, description, body and footer. */
export interface ScreenClassNames {
  readonly logo?: string;
  readonly header?: string;
  readonly title?: string;
  readonly description?: string;
  readonly body?: string;
  readonly footer?: string;
}
/** The first factors `SignInForm` can offer: a password, or an emailed magic link. */
export declare const SIGN_IN_METHODS: readonly ["password", "magic-link"];
/** A first factor of `SignInForm`: one of `SIGN_IN_METHODS`. */
export type SignInMethod = (typeof SIGN_IN_METHODS)[number];
export interface SignInFormProps extends ScreenSlots {
  /** Per field (`email`, `password`): its label, the line under it, a placeholder, its help and label-row slots. */
  readonly fields?: AuthFields<"email" | "password">;
  /** The auth adapter calls this screen uses; the provider's adapter when omitted. */
  readonly adapter?: Pick<AuthAdapter, "signInWithPassword" | "sendMagicLink" | "signInWithOAuth" | "resendCode">;
  /** OAuth buttons; defaults to the provider's list. `[]` hides them. */
  readonly providers?: readonly OAuthProvider[];
  /**
   * Which first factors are offered, first is the default.
   * @default ["password", "magic-link"]
   */
  readonly methods?: readonly SignInMethod[];
  /** The shown first factor, controlled; pair with `onMethodChange`. */
  readonly method?: SignInMethod;
  /** Called when the user switches the first factor, with the new one. */
  readonly onMethodChange?: (method: SignInMethod) => void;
  /**
   * The email the field starts with.
   * @default ""
   */
  readonly defaultEmail?: string;
  /**
   * Whether to show "Remember me".
   * @default true
   */
  readonly remember?: boolean;
  /** Called when the password or OAuth sign-in succeeds without a second factor, with the user. */
  readonly onSignedIn?: (user: AuthUser) => void;
  /** Called when the server asks for a second factor, with the challenge and the typed email. */
  readonly onMfaRequired?: (challenge: MfaChallenge, email: string) => void;
  /** Shows the "Forgot password?" link. */
  readonly onForgotPassword?: (email: string) => void;
  /** Shows "Create account" in the footer. */
  readonly onSignUp?: (email: string) => void;
}
/** The sign-in screen: OAuth buttons, then email with a password or a magic link, and links to reset or sign up. */
export declare function SignInForm({ adapter: adapterProp, providers: providersProp, methods, method: methodProp, onMethodChange, defaultEmail, remember: showRemember, onSignedIn, onMfaRequired, onForgotPassword, onSignUp, fields, ...slots }: SignInFormProps): import("react/jsx-runtime").JSX.Element;
export interface SignUpFormProps extends ScreenSlots {
  /** Per field (`name`, `email`, `password`): its label, the line under it, a placeholder, its help and label-row slots. */
  readonly fields?: AuthFields<"name" | "email" | "password">;
  /** The auth adapter calls this screen uses; the provider's adapter when omitted. */
  readonly adapter?: Pick<AuthAdapter, "signUp" | "signInWithOAuth">;
  /** OAuth buttons; defaults to the provider's list. `[]` hides them. */
  readonly providers?: readonly OAuthProvider[];
  /**
   * The email the field starts with.
   * @default ""
   */
  readonly defaultEmail?: string;
  /** The rules the new password must pass; the provider's policy, then `DEFAULT_PASSWORD_POLICY`, when omitted. */
  readonly policy?: PasswordPolicy;
  /** The strength estimator for the meter; the provider's, then `estimateStrength`, when omitted. */
  readonly estimator?: StrengthEstimator;
  /** A terms line with a required checkbox; omit to hide. */
  readonly terms?: ReactNode;
  /**
   * Whether to ask for a name.
   * @default true
   */
  readonly askName?: boolean;
  /** Called after the account is created, with the user and whether the email must be verified next. */
  readonly onSignedUp?: (result: {
    readonly user: AuthUser;
    readonly verifyEmail: boolean;
  }) => void;
  /** Called when an OAuth sign-up signs the user straight in, with the user. */
  readonly onSignedIn?: (user: AuthUser) => void;
  /** Shows "Already have an account? Sign in" in the footer; called with the typed email. */
  readonly onSignIn?: (email: string) => void;
}
/** The sign-up screen: OAuth buttons, then name, email and a new password with meter and checklist, and optional terms. */
export declare function SignUpForm({ adapter: adapterProp, providers: providersProp, defaultEmail, policy, estimator, terms, askName, onSignedUp, onSignedIn, onSignIn, fields, ...slots }: SignUpFormProps): import("react/jsx-runtime").JSX.Element;
export interface ForgotPasswordFormProps extends ScreenSlots {
  /** Per field (`email`): its label, the line under it, a placeholder, its help and label-row slots. */
  readonly fields?: AuthFields<"email">;
  /** The auth adapter's `requestPasswordReset` call; the provider's adapter when omitted. */
  readonly adapter?: Pick<AuthAdapter, "requestPasswordReset">;
  /**
   * The email the field starts with.
   * @default ""
   */
  readonly defaultEmail?: string;
  /** Shows a "Back to sign in" link; called when it is clicked. */
  readonly onBack?: () => void;
  /**
   * Seconds before "Resend" is enabled again.
   * @default 30
   */
  readonly cooldown?: number;
}
/** The forgot-password screen: asks for the email, sends a reset link, then offers a resend after a cooldown. */
export declare function ForgotPasswordForm({ adapter: adapterProp, defaultEmail, onBack, cooldown: cooldownSeconds, fields, ...slots }: ForgotPasswordFormProps): import("react/jsx-runtime").JSX.Element;
export interface ResetPasswordFormProps extends ScreenSlots {
  /** Per field (`password`, `confirm`): its label, the line under it, a placeholder, its help and label-row slots. */
  readonly fields?: AuthFields<"password" | "confirm">;
  /** The auth adapter's `resetPassword` call; the provider's adapter when omitted. */
  readonly adapter?: Pick<AuthAdapter, "resetPassword">;
  /** The token from the reset link. */
  readonly token: string;
  /** The rules the new password must pass; the provider's policy, then `DEFAULT_PASSWORD_POLICY`, when omitted. */
  readonly policy?: PasswordPolicy;
  /** The strength estimator for the meter; the provider's, then `estimateStrength`, when omitted. */
  readonly estimator?: StrengthEstimator;
  /** Name, email…: words the new password should not contain. */
  readonly userInputs?: readonly string[];
  /**
   * Whether to ask for the password twice.
   * @default true
   */
  readonly confirm?: boolean;
  /** Shows "Continue to sign in" after the reset; called when it is clicked. */
  readonly onDone?: () => void;
  /** Shown on an expired token: request a new link. */
  readonly onRequestNew?: () => void;
}
/** The reset-password screen opened from the emailed link: a new password with meter and checklist, and a confirm field. */
export declare function ResetPasswordForm({ adapter: adapterProp, token, policy, estimator, userInputs, confirm, onDone, onRequestNew, fields, ...slots }: ResetPasswordFormProps): import("react/jsx-runtime").JSX.Element;
/** Copy per method; replace through `methodLabels`. */
export declare const MFA_METHOD_COPY: { readonly [M in MfaMethod]: {
  readonly label: string;
  readonly prompt: string;
}; };
export interface TwoFactorChallengeProps extends ScreenSlots {
  /** Per field (`backupCode`; the code boxes have no label line): its label, the line under it, a placeholder, its help and label-row slots. */
  readonly fields?: AuthFields<"backupCode">;
  /** The auth adapter calls this screen uses; the provider's adapter when omitted. */
  readonly adapter?: Pick<AuthAdapter, "verifyMfa" | "resendCode">;
  /** What the server asked for: the methods offered and their masked destinations. */
  readonly challenge: MfaChallenge;
  /** The shown method, controlled; pair with `onMethodChange`. Default the challenge's first method. */
  readonly method?: MfaMethod;
  /** Called when the user switches method, with the new one. */
  readonly onMethodChange?: (method: MfaMethod) => void;
  /**
   * Whether to submit as soon as the last digit is typed.
   * @default true
   */
  readonly autoSubmit?: boolean;
  /**
   * Whether to offer "Trust this device for 30 days".
   * @default true
   */
  readonly trustDevice?: boolean;
  /** Called when the code is accepted, with the signed-in user. */
  readonly onVerified?: (user: AuthUser) => void;
  /** Shows "Cancel and sign out" in the footer; called when it is clicked. */
  readonly onCancel?: () => void;
}
/** The second-factor screen: a code from the authenticator app, a text, an email or a backup code, with resend and "trust this device". */
export declare function TwoFactorChallenge({ adapter: adapterProp, challenge, method: methodProp, onMethodChange, autoSubmit, trustDevice: offerTrust, onVerified, onCancel, fields, ...slots }: TwoFactorChallengeProps): import("react/jsx-runtime").JSX.Element;
export interface EmailVerificationProps extends ScreenSlots {
  /** The auth adapter calls this screen uses; the provider's adapter when omitted. */
  readonly adapter?: Pick<AuthAdapter, "verifyEmail" | "resendCode">;
  /** The address the code was sent to. */
  readonly email: string;
  /**
   * Whether to show the address masked.
   * @default false
   */
  readonly mask?: boolean;
  /** Called when the code is accepted. */
  readonly onVerified?: () => void;
  /** Shows "Wrong address? Change email" in the footer; called when it is clicked. */
  readonly onChangeEmail?: () => void;
  /**
   * Seconds before the first resend is allowed.
   * @default 30
   */
  readonly initialCooldown?: number;
}
/** The verify-email screen: a code field for the emailed code, with a resend after a cooldown. */
export declare function EmailVerification({ adapter: adapterProp, email, mask, onVerified, onChangeEmail, initialCooldown, ...slots }: EmailVerificationProps): import("react/jsx-runtime").JSX.Element;
export interface AuthFlowProps {
  /** The auth adapter every screen uses; the provider's adapter when omitted. */
  readonly adapter?: AuthAdapter;
  /** OAuth buttons for sign-in and sign-up; defaults to the provider's list. */
  readonly providers?: readonly OAuthProvider[];
  /**
   * The state the journey starts in, uncontrolled.
   * @default `INITIAL_AUTH_FLOW`
   */
  readonly initial?: AuthFlowState;
  /** Controlled state (with `onStateChange`), e.g. mirrored into the URL. */
  readonly state?: AuthFlowState;
  /** Called on every transition, with the new state. */
  readonly onStateChange?: (state: AuthFlowState) => void;
  /** A logo above each screen's heading. */
  readonly logo?: ReactNode;
  /** The terms line shown on sign-up, with a required checkbox. */
  readonly terms?: ReactNode;
  /** Classes for each screen's card. */
  readonly className?: string;
  /** What shows once signed in. Default: a small "Signed in as" card with Sign out. */
  readonly renderDone?: (user: AuthUser, signOut: () => void) => ReactNode;
}
/** Sign in → two-step → done, sign up → verify → done, forgot → sent, on `authFlowReducer`. */
export declare function AuthFlow({ adapter, providers, initial, state: controlled, onStateChange, logo, terms, className, renderDone }: AuthFlowProps): import("react/jsx-runtime").JSX.Element;
/** The default "you're in" card. */
export declare function SignedIn({ user, onSignOut, className }: {
  /** The signed-in user, named in the card. */
  readonly user: AuthUser;
  /** Shows a Sign out button; called when it is clicked. */
  readonly onSignOut?: () => void;
  /** Classes for the card. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion