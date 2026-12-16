import { Member, Role, TeamAdapter } from "../../core/roles.js";
import "../../core/index.js";
import { AuthFields } from "../field-settings.js";
import { ReactNode } from "react";
//#region src/ui/team/invite.d.ts
/** Why a chip is marked. */
export type InviteChipState = "valid" | "invalid" | "duplicate";
/** One email in the invite field, with whether it is valid, invalid or already a member. */
export interface InviteChip {
  readonly email: string;
  readonly state: InviteChipState;
}
/** Adds the emails in `text` to `chips`, classifying each against `existing` and the chips already there. */
export declare function addInviteChips(chips: readonly InviteChip[], text: string, existing: readonly string[]): InviteChip[];
export interface InviteMembersProps {
  /** The roles to choose from. */
  readonly roles: readonly Role[];
  /** The role preselected. Default: the last role (usually the least privileged). */
  readonly defaultRoleId?: string;
  /**
   * Emails already on the team, so they are flagged instead of re-invited.
   * @default []
   */
  readonly existing?: readonly string[];
  /** The team adapter's `invite` call; the provider's adapter when omitted. */
  readonly adapter?: Pick<TeamAdapter, "invite">;
  /** Called after a successful send, with the invited members. */
  readonly onInvited?: (members: readonly Member[]) => void;
  /**
   * Whether to show the note field.
   * @default true
   */
  readonly withMessage?: boolean;
  /**
   * Most invites in one go.
   * @default 50
   */
  readonly max?: number;
  /**
   * Per field (`emails`, `role`, `note`): its label, the line under it (the emails field's count line stays when unset),
   * a placeholder, its help and label-row slots.
   */
  readonly fields?: AuthFields<"emails" | "role" | "note">;
  /** Classes for the form. */
  readonly className?: string;
}
/** The inline invite form: pasted or typed emails become chips, then a role, an optional note and Send. */
export declare function InviteMembers({ roles, defaultRoleId, existing, adapter, onInvited, withMessage, max, fields, className }: InviteMembersProps): import("react/jsx-runtime").JSX.Element;
export interface InviteDialogProps extends InviteMembersProps {
  /** The trigger's content. Default "Invite people". */
  readonly trigger?: ReactNode;
  /** Whether the dialog is open, controlled; pair with `onOpenChange`. */
  readonly open?: boolean;
  /** Called when the dialog opens or closes, with whether it is open. */
  readonly onOpenChange?: (open: boolean) => void;
}
/** The invite form in the overlay kit's `Modal` (shared stack, focus return, Escape); closes after a successful send. Open is controlled or uncontrolled. */
export declare function InviteDialog({ trigger, open: openProp, onOpenChange, onInvited, ...props }: InviteDialogProps): import("react/jsx-runtime").JSX.Element;
//#endregion