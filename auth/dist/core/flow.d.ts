import { AuthUser, MfaChallenge } from "./model.js";
//#region src/core/flow.d.ts
/** Every screen of the auth journey, in order. */
export declare const AUTH_VIEWS: readonly ["sign-in", "sign-up", "forgot", "reset", "mfa", "verify-email", "done"];
/** A screen of the auth journey: one of `AUTH_VIEWS`. */
export type AuthView = (typeof AUTH_VIEWS)[number];
/** Where the auth journey is: the screen showing and the data that screen needs. */
export type AuthFlowState = {
  /** The screen showing: one of `AUTH_VIEWS`; the other fields are what that screen needs. */
  readonly view: "sign-in";
  readonly email?: string;
} | {
  readonly view: "sign-up";
  readonly email?: string;
} | {
  readonly view: "forgot";
  readonly email?: string;
} | {
  readonly view: "reset";
  readonly token: string;
} | {
  readonly view: "mfa";
  readonly challenge: MfaChallenge;
  readonly email?: string;
} | {
  readonly view: "verify-email";
  readonly email: string;
  readonly user: AuthUser;
} | {
  readonly view: "done";
  readonly user: AuthUser;
};
/** What can happen on a screen: navigation, a sign-in or sign-up outcome, a verified email, a reset, a sign-out. */
export type AuthFlowEvent = {
  readonly type: "go";
  readonly view: "sign-in" | "sign-up" | "forgot";
  readonly email?: string;
} | {
  readonly type: "open-reset";
  readonly token: string;
} | {
  readonly type: "mfa-required";
  readonly challenge: MfaChallenge;
  readonly email?: string;
} | {
  readonly type: "signed-in";
  readonly user: AuthUser;
} | {
  readonly type: "signed-up";
  readonly user: AuthUser;
  readonly verifyEmail: boolean;
} | {
  readonly type: "email-verified";
} | {
  readonly type: "password-reset";
} | {
  readonly type: "sign-out";
};
/** Where the journey starts: the sign-in screen. */
export declare const INITIAL_AUTH_FLOW: AuthFlowState;
/** The next flow state after `event`; events that do not apply to the current screen leave it unchanged. */
export declare function authFlowReducer(state: AuthFlowState, event: AuthFlowEvent): AuthFlowState;
//#endregion