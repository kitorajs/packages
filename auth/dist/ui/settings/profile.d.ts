import { AuthUser } from "../../core/model.js";
import { AccountAdapter } from "../../core/adapter.js";
import { PasswordPolicy } from "../../core/password.js";
import "../../core/index.js";
import { AuthFields, AuthHelpDisplay } from "../field-settings.js";
import { RenderHelp } from "@kitora/form/react";
//#region src/ui/settings/profile.d.ts
/** The avatar every settings preset shows: the image when there is one, else initials. */
export declare function UserAvatar({ user, size, className }: {
  /** The user to show: their avatar image, else initials from the name or email. */
  readonly user: Pick<AuthUser, "name" | "email" | "avatarUrl">;
  /**
   * Width and height in px.
   * @default 40
   */
  readonly size?: number;
  /** Classes for the avatar. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface ProfileSettingsProps {
  /** The signed-in user whose profile is edited. */
  readonly user: AuthUser;
  /** The account adapter's `updateProfile` call; the provider's adapter when omitted. */
  readonly adapter?: Pick<AccountAdapter, "updateProfile">;
  /** Called after a successful save, with the updated user. */
  readonly onSaved?: (user: AuthUser) => void;
  /**
   * Whether to show the username field.
   * @default true
   */
  readonly username?: boolean;
  /** Per field (`name`, `username`, `avatar`): its label, the line under it, a placeholder, its help and label-row slots. */
  readonly fields?: AuthFields<"name" | "username" | "avatar">;
  /** Draws the help of every field in this section yourself (a field's own `renderHelp` in `fields` wins). */
  readonly renderHelp?: RenderHelp;
  /** Where the help of every field in this section shows: `popover` or `inline`. */
  readonly helpDisplay?: AuthHelpDisplay;
  /** Classes for the section. */
  readonly className?: string;
}
/** Settings section for name, username and avatar URL; Save is enabled only when something changed. */
export declare function ProfileSettings({ user, adapter, onSaved, username, fields, renderHelp, helpDisplay, className }: ProfileSettingsProps): import("react/jsx-runtime").JSX.Element;
export interface EmailSettingsProps {
  /** The user's current email and whether it is verified. */
  readonly user: Pick<AuthUser, "email" | "emailVerified">;
  /** The account adapter's `changeEmail` call; the provider's adapter when omitted. */
  readonly adapter?: Pick<AccountAdapter, "changeEmail">;
  /** Called after a change is requested, with the new address awaiting verification. */
  readonly onChanged?: (pending: string) => void;
  /** Per field (`email`, `password`): its label, the line under it, a placeholder, its help and label-row slots. */
  readonly fields?: AuthFields<"email" | "password">;
  /** Draws the help of every field in this section yourself (a field's own `renderHelp` in `fields` wins). */
  readonly renderHelp?: RenderHelp;
  /** Where the help of every field in this section shows: `popover` or `inline`. */
  readonly helpDisplay?: AuthHelpDisplay;
  /** Classes for the section. */
  readonly className?: string;
}
/** Settings section showing the email and its verification state, with a form to change it that asks for the current password. */
export declare function EmailSettings({ user, adapter, onChanged, fields, renderHelp, helpDisplay, className }: EmailSettingsProps): import("react/jsx-runtime").JSX.Element;
export interface ChangePasswordFormProps {
  /** The account adapter's `changePassword` call; the provider's adapter when omitted. */
  readonly adapter?: Pick<AccountAdapter, "changePassword">;
  /** The rules the new password must pass; the provider's policy, then `DEFAULT_PASSWORD_POLICY`, when omitted. */
  readonly policy?: PasswordPolicy;
  /** Name, email…: words the new password should not contain. */
  readonly userInputs?: readonly string[];
  /** Called after the password is changed. */
  readonly onChanged?: () => void;
  /** Per field (`current`, `next`, `confirm`): its label, the line under it, a placeholder, its help and label-row slots. */
  readonly fields?: AuthFields<"current" | "next" | "confirm">;
  /** Draws the help of every field in this section yourself (a field's own `renderHelp` in `fields` wins). */
  readonly renderHelp?: RenderHelp;
  /** Where the help of every field in this section shows: `popover` or `inline`. */
  readonly helpDisplay?: AuthHelpDisplay;
  /** Classes for the section. */
  readonly className?: string;
}
/** Settings section to change the password, with fields for the current one, a new one with meter and checklist, and a confirm, plus an option to sign out other devices. */
export declare function ChangePasswordForm({ adapter, policy, userInputs, onChanged, fields, renderHelp, helpDisplay, className }: ChangePasswordFormProps): import("react/jsx-runtime").JSX.Element;
//#endregion