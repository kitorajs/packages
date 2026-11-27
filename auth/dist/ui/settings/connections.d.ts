import { OAuthProvider } from "../../core/model.js";
import { AccountAdapter } from "../../core/adapter.js";
import "../../core/index.js";
//#region src/ui/settings/connections.d.ts
/** Labels for the providers the fake returns; pass `providers` for your own. */
export declare const CONNECTION_PROVIDERS: readonly OAuthProvider[];
export interface ConnectedAccountsProps {
  /** The account adapter calls this preset uses; the provider's adapter when omitted. */
  readonly adapter?: Pick<AccountAdapter, "listConnections" | "connect" | "disconnect">;
  /**
   * Labels for the provider ids the adapter returns (`CONNECTION_PROVIDERS`).
   * @default [{ id: "google", label: "Google" }, { id: "github", label: "GitHub" }, { id: "microsoft", label: "Microsoft" }, { id: "apple", label: "Apple" }, { id: "gitlab", label: "GitLab" }]
   */
  readonly providers?: readonly OAuthProvider[];
  /** Classes for the section. */
  readonly className?: string;
}
/** Settings section listing linked sign-in providers, each with Connect or Disconnect; a refused disconnect shows its error on the row. */
export declare function ConnectedAccounts({ adapter, providers, className }: ConnectedAccountsProps): import("react/jsx-runtime").JSX.Element;
//#endregion