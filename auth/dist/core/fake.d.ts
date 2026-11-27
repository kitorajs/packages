import { AuthSession, AuthUser } from "./model.js";
import { AccountAdapter, AuthAdapter } from "./adapter.js";
import { RandomSource } from "./random.js";
import { Member, Role, TeamAdapter } from "./roles.js";
//#region src/core/fake.d.ts
/** The credentials and codes the fakes accept, so a demo can print them. */
export declare const FAKE_AUTH: {
  readonly password: "Analytical-1843";
  /** Signs in straight away. */
  readonly email: "ada@example.com";
  /** Has two-step verification on. */
  readonly mfaEmail: "grace@example.com";
  /** Always locked. */
  readonly lockedEmail: "locked@example.com";
  /** Already registered (sign-up fails). */
  readonly takenEmail: "taken@example.com";
  /** The one valid OTP for 2FA, email verification and TOTP setup. */
  readonly code: "123456";
  /** A reset token that has expired. */
  readonly expiredToken: "expired";
  /** Wrong passwords allowed before `rate-limited`. */
  readonly maxAttempts: 5;
};
/** Options for the in-memory fake adapters: call latency, random source and clock. */
export interface FakeOptions {
  /**
   * Milliseconds per call; the team fake uses 500 when unset.
   * @default 600
   */
  readonly latency?: number;
  readonly random?: RandomSource;
  /**
   * Clock, for session times.
   * @default `Date.now`
   */
  readonly now?: () => number;
}
/** An in-memory `AuthAdapter` for demos and tests; accepts the {@link FAKE_AUTH} credentials and exposes the backup codes it made. */
export declare function createFakeAuthAdapter(options?: FakeOptions): AuthAdapter & {
  readonly backupCodes: readonly string[];
};
/** Demo sessions relative to `now`. */
export declare function fakeSessions(now: number): AuthSession[];
/** An in-memory `AccountAdapter` for `user`, with fake sessions, connections and two-factor setup, for demos and tests. */
export declare function createFakeAccountAdapter(user: AuthUser, options?: FakeOptions): AccountAdapter;
/** An in-memory `TeamAdapter` seeded with `seed` members, for demos and tests of the team screens. */
export declare function createFakeTeamAdapter(seed: readonly Member[], options?: FakeOptions & {
  readonly roles?: readonly Role[];
}): TeamAdapter;
//#endregion