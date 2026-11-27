//#region src/core/model.d.ts
/** The signed-in user as the auth screens show it. */
export interface AuthUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly emailVerified: boolean;
  readonly avatarUrl?: string;
  readonly username?: string;
}
/** Second-factor methods the challenge screen can offer. */
export declare const MFA_METHODS: readonly ["totp", "sms", "email", "backup"];
/** A second-factor method: one of `MFA_METHODS`. */
export type MfaMethod = (typeof MFA_METHODS)[number];
/** What the server asked for after a correct password. */
export interface MfaChallenge {
  readonly id: string;
  readonly methods: readonly MfaMethod[];
  /** Masked destination per delivered method ("+1 ••• ••42"). */
  readonly destinations?: Partial<Record<MfaMethod, string>>;
}
/** How a first-factor sign-in ended. */
export type SignInOutcome = {
  readonly status: "signed-in";
  readonly user: AuthUser;
} | {
  readonly status: "mfa-required";
  readonly challenge: MfaChallenge;
};
/** Every `status` a `SignInOutcome` can have. */
export declare const SIGN_IN_STATUSES: readonly ["signed-in", "mfa-required"];
/** A signed-in device. */
export interface AuthSession {
  readonly id: string;
  readonly device: "desktop" | "mobile" | "tablet" | "unknown";
  /** "Chrome 141", "Safari", "Firefox". */
  readonly browser: string;
  /** "macOS", "iOS 26", "Windows 11". */
  readonly os: string;
  readonly location?: string;
  readonly ip?: string;
  /** Epoch ms. */
  readonly lastActiveAt: number;
  readonly createdAt: number;
  /** The session this page is running in; it cannot be revoked from the list. */
  readonly current?: boolean;
}
/** An OAuth / SSO identity linked to the account. */
export interface ConnectedAccount {
  readonly provider: string;
  /** The account's handle or email on the provider; absent when not connected. */
  readonly handle?: string;
  readonly connectedAt?: number;
}
/** A sign-in provider shown as a button. `icon` is a key the ui maps to an icon, or any string your renderer understands. */
export interface OAuthProvider {
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
}
/** TOTP enrolment data from the server: what the setup screen shows. */
export interface TotpEnrollment {
  readonly secret: string;
  readonly uri: string;
}
//#endregion