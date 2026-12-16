import { AccountAdapter } from "../../core/adapter.js";
import "../../core/index.js";
import { ClipboardAdapter } from "../../dom/clipboard.js";
import { FileSaver } from "../../dom/download.js";
import { AuthFields } from "../field-settings.js";
import { ReactNode } from "react";
//#region src/ui/settings/two-factor.d.ts
export interface BackupCodesProps {
  /** The codes to show, formatted for display. */
  readonly codes: readonly string[];
  /**
   * Codes already used (shown struck through).
   * @default []
   */
  readonly used?: readonly string[];
  /**
   * Heading of the downloaded file.
   * @default "Backup codes"
   */
  readonly fileHeading?: string;
  /**
   * Name of the downloaded file (`BACKUP_CODES_FILENAME`).
   * @default "backup-codes.txt"
   */
  readonly filename?: string;
  /** Shows a Regenerate action (with confirm). */
  readonly onRegenerate?: () => void | Promise<unknown>;
  /** Whether a regenerate call is running; shows a spinner on its confirm. */
  readonly regenerating?: boolean;
  /** Classes for the outer element. */
  readonly className?: string;
  /** Classes for the code grid, each code and the action row. */
  readonly classNames?: {
    readonly grid?: string;
    readonly code?: string;
    readonly actions?: string;
  };
  /** Where Copy writes; default the provider's, then navigator.clipboard. */
  readonly clipboard?: ClipboardAdapter;
  /** How Download saves; default the provider's, then a browser download. */
  readonly fileSaver?: FileSaver;
}
/** The codes in a two-column mono grid with Copy, Download and (optionally) Regenerate. */
export declare function BackupCodes({ codes, used, fileHeading, filename, onRegenerate, regenerating, className, classNames, clipboard, fileSaver: fileSaverProp }: BackupCodesProps): import("react/jsx-runtime").JSX.Element;
/** The setup flow's steps, in order. */
export declare const TWO_FACTOR_STEPS: readonly ["scan", "verify", "codes", "done"];
/** A step of the authenticator setup flow: one of `TWO_FACTOR_STEPS`. */
export type TwoFactorStep = (typeof TWO_FACTOR_STEPS)[number];
/** The step dots above the setup flow. */
export declare function SetupSteps({ step, className }: {
  /** The current step; earlier steps show a tick. */
  readonly step: TwoFactorStep;
  /** Classes for the list. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface TwoFactorSetupProps {
  /** The account adapter's TOTP setup calls; the provider's adapter when omitted. */
  readonly adapter?: Pick<AccountAdapter, "startTotpSetup" | "confirmTotpSetup">;
  /** Called when the user finishes (after saving the codes). */
  readonly onEnabled?: (backupCodes: readonly string[]) => void;
  /** Called when the user cancels the setup. */
  readonly onCancel?: () => void;
  /** Classes for the flow's outer element. */
  readonly className?: string;
  /** The shown step, controlled; pair with `onStepChange`. */
  readonly step?: TwoFactorStep;
  /** Called when the step changes, with the new step. */
  readonly onStepChange?: (step: TwoFactorStep) => void;
}
/** Authenticator-app enrolment: QR + manual key, the first code, then the backup codes. */
export declare function TwoFactorSetup({ adapter, onEnabled, onCancel, className, step: stepProp, onStepChange }: TwoFactorSetupProps): import("react/jsx-runtime").JSX.Element;
export interface TwoFactorStatusProps {
  /** The account adapter's two-factor calls; the provider's adapter when omitted. */
  readonly adapter?: Pick<AccountAdapter, "startTotpSetup" | "confirmTotpSetup" | "disableTotp" | "regenerateBackupCodes">;
  /**
   * Whether two-step verification is on at first, uncontrolled.
   * @default false
   */
  readonly defaultEnabled?: boolean;
  /** Whether two-step verification is on, controlled; pair with `onEnabledChange`. */
  readonly enabled?: boolean;
  /** Called when two-step verification is turned on or off, with the new state. */
  readonly onEnabledChange?: (enabled: boolean) => void;
  /** Codes to show when already on. */
  readonly backupCodes?: readonly string[];
  /** Per field (`password`, asked before turning it off): its label, the line under it, a placeholder, its help and label-row slots. */
  readonly fields?: AuthFields<"password">;
  /** Classes for the section. */
  readonly className?: string;
  /** Extra content under the header (e.g. other methods). */
  readonly children?: ReactNode;
}
/** The whole two-step section: off → setup flow → on, with codes and turn off. */
export declare function TwoFactorStatus({ adapter, defaultEnabled, enabled: controlled, onEnabledChange, backupCodes, fields, className, children }: TwoFactorStatusProps): import("react/jsx-runtime").JSX.Element;
//#endregion