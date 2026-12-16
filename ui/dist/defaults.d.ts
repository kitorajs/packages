import { ApiKeyCardDefaults } from "./api-key-card.js";
import { BulkActionBarDefaults } from "./bulk-action-bar.js";
import { TruncatedTextDefaults } from "./truncate.js";
import { IconButtonDefaults } from "./icon-button.js";
import { ContextualHelpDefaults } from "./contextual-help.js";
import { FilterBarDefaults } from "./filter-bar.js";
import { NumberFieldDefaults } from "./number-field.js";
import { OTPFieldDefaults } from "./otp-field.js";
import { PasswordInputDefaults } from "./password-input.js";
import { SearchInputDefaults } from "./search-input.js";
import { SecretInputDefaults } from "./secret-input.js";
import * as React from "react";
//#region src/defaults.d.ts
/** The defaults of every ui part that reads them, one key per part. */
export interface UIDefaults {
  /** `ContextualHelp` and its parts: icon, size, placement, width, height limit, arrow, close button, hover, words… */
  contextualHelp?: ContextualHelpDefaults;
  /** `SearchInput`: placeholder, clear button and its name. */
  searchInput?: SearchInputDefaults;
  /** `BulkActionBar`: every word it shows or announces (the datagrid's and the task list's bars read them too). */
  bulkActionBar?: BulkActionBarDefaults;
  /** `PasswordInput`: the toggle's names and icon, the Caps Lock warning, the strength words and scorer, the masking. */
  passwordInput?: PasswordInputDefaults;
  /** `SecretInput`: the masking (`password` or `text`), the paste button, the eye's icon and every word. */
  secretInput?: SecretInputDefaults;
  /** `NumberFieldControl`: the steppers' names and icons, whether they show, the formatting locale. */
  numberField?: NumberFieldDefaults;
  /** `OTPField`: the box size, the grouping and the words. */
  otpField?: OTPFieldDefaults;
  /** `FilterBar`: every word it shows or announces (the task list's filter bar reads them too). */
  filterBar?: FilterBarDefaults;
  /** `ApiKeyCard`: how much of a masked key shows, the mask's length and every word. */
  apiKeyCard?: ApiKeyCardDefaults;
  /** `IconButton` and `IconName`: how an icon-only control shows its name on hover (`title`, `tooltip` or `none`). */
  iconButton?: IconButtonDefaults;
  /** `TruncatedText`: how cut texts measure themselves (`measure: "rest"` around a long list). */
  truncatedText?: TruncatedTextDefaults;
}
/** One part's key in {@link UIDefaults}. */
export type UIDefaultsKey = keyof UIDefaults;
/**
 * One part's defaults with `over` on top: unset (`undefined`) values of `over` keep `base`'s, plain-object values merge one
 * level deeper, the rest replace. Returns `base` itself when `over` adds nothing, so a result stays stable.
 */
export declare function mergeDefaults<T extends object>(base: T | undefined, over: T | undefined): T | undefined;
/**
 * A part's props with its defaults filled in: every prop the caller left `undefined` takes the default, and a plain-object
 * prop (`labels`, `classNames`) merges over the default's. Built-in defaults stay with the part (`size ?? "xs"`).
 */
export declare function withDefaults<P extends object>(defaults: Partial<P> | undefined, props: P): P;
/** Two sets of defaults merged per part (see {@link mergeDefaults}); `inner` wins. */
export declare function mergeUIDefaults(outer: UIDefaults, inner: UIDefaults): UIDefaults;
export type UIDefaultsProviderProps = UIDefaults & {
  /** The parts that read these defaults. */
  children?: React.ReactNode;
};
/**
 * Sets app-wide defaults for the ui parts below, one prop per part: `<UIDefaultsProvider contextualHelp={{ size: "sm",
 * labels: { close: "Fermer" } }}>`. Nests and merges with the providers above (see the rules at the top of this file).
 * Define each part's object once (module scope or `useMemo`), so the parts below re-render only when it changes.
 */
export declare function UIDefaultsProvider({ children, ...own }: UIDefaultsProviderProps): React.FunctionComponentElement<React.ProviderProps<UIDefaults>>;
/** Every part's defaults from the providers above (an empty object with none). */
export declare function useAllUIDefaults(): UIDefaults;
/** One part's defaults from the providers above (an empty object with none); stable while the providers' values are. */
export declare function useUIDefaults<K extends UIDefaultsKey>(part: K): NonNullable<UIDefaults[K]>;
//#endregion