import { AuthResult } from "./errors.js";
import { AuthSession, AuthUser, ConnectedAccount, MfaMethod, SignInOutcome, TotpEnrollment } from "./model.js";
//#region src/core/adapter.d.ts
/** Signing in and out, sign-up, recovery and verification. */
export interface AuthAdapter {
  signInWithPassword(input: {
    readonly email: string;
    readonly password: string;
    readonly remember: boolean;
  }): Promise<AuthResult<SignInOutcome>>;
  sendMagicLink(input: {
    readonly email: string;
  }): Promise<AuthResult<{
    readonly sentTo: string;
  }>>;
  signInWithOAuth(input: {
    readonly provider: string;
  }): Promise<AuthResult<SignInOutcome>>;
  signUp(input: {
    readonly name: string;
    readonly email: string;
    readonly password: string;
  }): Promise<AuthResult<{
    readonly user: AuthUser;
    readonly verifyEmail: boolean;
  }>>;
  requestPasswordReset(input: {
    readonly email: string;
  }): Promise<AuthResult>;
  resetPassword(input: {
    readonly token: string;
    readonly password: string;
  }): Promise<AuthResult>;
  verifyMfa(input: {
    readonly challengeId: string;
    readonly method: MfaMethod;
    readonly code: string;
    readonly trustDevice: boolean;
  }): Promise<AuthResult<{
    readonly user: AuthUser;
  }>>;
  /** Re-sends a code (2FA by SMS/email, email verification). Resolves with the cooldown in seconds. */
  resendCode(input: {
    readonly purpose: "mfa" | "verify-email";
    readonly challengeId?: string;
    readonly method?: MfaMethod;
  }): Promise<AuthResult<{
    readonly cooldown: number;
  }>>;
  verifyEmail(input: {
    readonly code: string;
  }): Promise<AuthResult>;
}
/** The signed-in user's own account and security settings. */
export interface AccountAdapter {
  updateProfile(input: {
    readonly name: string;
    readonly username?: string;
    readonly avatarUrl?: string;
  }): Promise<AuthResult<AuthUser>>;
  changeEmail(input: {
    readonly email: string;
    readonly password: string;
  }): Promise<AuthResult<{
    readonly pending: string;
  }>>;
  changePassword(input: {
    readonly current: string;
    readonly next: string;
    readonly signOutOthers: boolean;
  }): Promise<AuthResult>;
  listSessions(): Promise<AuthResult<readonly AuthSession[]>>;
  revokeSession(input: {
    readonly id: string;
  }): Promise<AuthResult>;
  revokeOtherSessions(): Promise<AuthResult<{
    readonly revoked: number;
  }>>;
  listConnections(): Promise<AuthResult<readonly ConnectedAccount[]>>;
  connect(input: {
    readonly provider: string;
  }): Promise<AuthResult<ConnectedAccount>>;
  disconnect(input: {
    readonly provider: string;
  }): Promise<AuthResult>;
  startTotpSetup(): Promise<AuthResult<TotpEnrollment>>;
  /** Confirms the first code; resolves with fresh backup codes. */
  confirmTotpSetup(input: {
    readonly code: string;
  }): Promise<AuthResult<{
    readonly backupCodes: readonly string[];
  }>>;
  disableTotp(input: {
    readonly password: string;
  }): Promise<AuthResult>;
  regenerateBackupCodes(): Promise<AuthResult<{
    readonly backupCodes: readonly string[];
  }>>;
}
//#endregion