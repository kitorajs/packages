import { AuthErrorCode } from "../core/errors.js";
import { OAuthProvider } from "../core/model.js";
import { AccountAdapter, AuthAdapter } from "../core/adapter.js";
import { TeamAdapter } from "../core/roles.js";
import { PasswordPolicy, StrengthEstimator } from "../core/password.js";
import "../core/index.js";
import { ClipboardAdapter } from "../dom/clipboard.js";
import { FileSaver } from "../dom/download.js";
import { ReactNode } from "react";
//#region src/react/context.d.ts
/** What `AuthKitProvider` shares with every auth preset below it: adapters, password rules, providers, copy and file seams. */
export interface AuthKitConfig {
  /** The adapter for sign-in, sign-up, reset and verification calls. */
  readonly auth?: AuthAdapter;
  /** The adapter for the signed-in account's settings: profile, sessions, connections, two-factor. */
  readonly account?: AccountAdapter;
  /** The adapter for members, invites and roles. */
  readonly team?: TeamAdapter;
  /** OAuth buttons shown by sign-in and sign-up. */
  readonly providers?: readonly OAuthProvider[];
  /** The rules a new password must pass; presets fall back to `DEFAULT_PASSWORD_POLICY`. */
  readonly passwordPolicy?: PasswordPolicy;
  /** The strength estimator for the meter; presets fall back to `estimateStrength`. */
  readonly strength?: StrengthEstimator;
  /** Overrides for the error messages per code. */
  readonly messages?: Partial<Record<AuthErrorCode, string>>;
  /** Product name used in copy ("Sign in to Acme"). */
  readonly appName?: string;
  /**
   * Where "Copy" writes; the browser default uses navigator.clipboard.
   * @default `browserClipboard`
   */
  readonly clipboard?: ClipboardAdapter;
  /**
   * How "Download" saves a file; the browser default clicks a Blob URL anchor.
   * @default `browserFileSaver`
   */
  readonly fileSaver?: FileSaver;
}
/** Shares adapters and policies with every auth preset inside it; a preset's own prop wins over the provider's. */
export declare function AuthKitProvider({ children, ...config }: AuthKitConfig & {
  /** The app or subtree whose auth presets read this configuration. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The nearest `AuthKitProvider`'s configuration, or an empty one outside any provider. */
export declare function useAuthKit(): AuthKitConfig;
/** Thrown when a preset has no adapter from its props or the provider. */
export declare class MissingAdapterError extends Error {
  constructor(kind: "auth" | "account" | "team");
}
/** The auth adapter from `prop`, else from the provider; throws `MissingAdapterError` when neither has one. */
export declare function useAuthAdapter<A extends Partial<AuthAdapter>>(prop: A | undefined): A | AuthAdapter;
/** The account adapter from `prop`, else from the provider; throws `MissingAdapterError` when neither has one. */
export declare function useAccountAdapter<A extends Partial<AccountAdapter>>(prop: A | undefined): A | AccountAdapter;
/** The team adapter from `prop`, else from the provider; throws `MissingAdapterError` when neither has one. */
export declare function useTeamAdapter<A extends Partial<TeamAdapter>>(prop: A | undefined): A | TeamAdapter;
/** The policy and estimator in effect: props, then the provider, then the defaults. */
export declare function usePasswordConfig(policy?: PasswordPolicy, strength?: StrengthEstimator): {
  readonly policy: PasswordPolicy;
  readonly strength: StrengthEstimator;
};
/** The clipboard in effect: the argument, then the provider, then the browser default. */
export declare function useClipboard(clipboard?: ClipboardAdapter): ClipboardAdapter;
/** The file saver in effect: the argument, then the provider, then the browser default. */
export declare function useFileSaver(fileSaver?: FileSaver): FileSaver;
//#endregion