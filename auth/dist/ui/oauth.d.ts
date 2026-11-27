import { OAuthProvider } from "../core/model.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/ui/oauth.d.ts
/** Built-in provider marks, keyed by `OAuthProvider.icon` (or `id`). Pass `icons` to add or replace. */
export declare const PROVIDER_ICONS: {
  readonly [key: string]: ReactNode;
};
/** A common default set. */
export declare const DEFAULT_PROVIDERS: readonly OAuthProvider[];
/** A provider's mark from the icon map, falling back to the map's `sso` icon. */
export declare function ProviderIcon({ provider, icons, className }: {
  /** The provider, or an icon key; a provider is looked up by its `icon`, else its `id`. */
  readonly provider: OAuthProvider | string;
  /**
   * The icon map to look in.
   * @default `PROVIDER_ICONS`
   */
  readonly icons?: {
    readonly [key: string]: ReactNode;
  };
  /** Classes for the icon's wrapper. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface OAuthButtonsProps {
  /** The providers to show, one button each. */
  readonly providers: readonly OAuthProvider[];
  /** Called when a provider's button is clicked, with that provider. */
  readonly onSelect: (provider: OAuthProvider) => void;
  /** The provider whose redirect is in flight (spinner, others disabled). */
  readonly pending?: string | null;
  /** `"list"`: full-width "Continue with X" rows. `"grid"`: icon + name tiles. `"icons"`: one row of icon buttons. Default list for ≤ 2, grid above. */
  readonly layout?: OAuthLayout;
  /**
   * The words before the provider's name on each button and in icon buttons' labels.
   * @default "Continue with"
   */
  readonly verb?: string;
  /** Icons keyed by `OAuthProvider.icon` or `id`, replacing `PROVIDER_ICONS`; a key with no icon shows the map's `sso` entry. */
  readonly icons?: {
    readonly [key: string]: ReactNode;
  };
  /** Whether every button is disabled. */
  readonly disabled?: boolean;
  /** Classes for the button group. */
  readonly className?: string;
  /** Classes for each button and its icon. */
  readonly classNames?: {
    readonly button?: string;
    readonly icon?: string;
  };
  /** Replaces a button's text (the icon and the button stay). */
  readonly renderLabel?: (provider: OAuthProvider, layout: OAuthLayout) => ReactNode;
}
/** How `OAuthButtons` lays out: full-width rows, two-column tiles, or one row of icon buttons. */
export type OAuthLayout = "list" | "grid" | "icons";
/** Social and SSO sign-in buttons, one per provider; the pending one shows a spinner and the others are disabled. */
export declare function OAuthButtons({ providers, onSelect, pending, layout, verb, icons, disabled, className, classNames, renderLabel }: OAuthButtonsProps): import("react/jsx-runtime").JSX.Element;
//#endregion