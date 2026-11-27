import { Member, MemberStatus, Role, TeamAdapter } from "../../core/roles.js";
import "../../core/index.js";
import { ReactNode } from "react";
import "@kitora/collections/ui";
//#region src/ui/team/members-table.d.ts
/** Status badge colours; restyle through `data-status`. */
export declare const MEMBER_STATUS_CLASS: { readonly [S in MemberStatus]: string; };
/** A small coloured badge for a member's status: Active, Invited or Suspended. */
export declare function MemberStatusBadge({ status, className }: {
  /** The status to show. */
  readonly status: MemberStatus;
  /** Classes for the badge. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Initials on a tint picked from the id, or the avatar image. */
export declare function MemberAvatar({ member, className }: {
  /** The member to show: their avatar image, else initials on a tint picked from the id. */
  readonly member: Pick<Member, "id" | "name" | "email" | "avatarUrl">;
  /** Classes for the avatar. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** "1 … 4 5 6 … 12" page slots. */
export declare function pageSlots(page: number, pages: number): (number | "gap")[];
export interface MembersPagerProps {
  /** The 1-based current page. */
  readonly page: number;
  /** Rows per page. */
  readonly pageSize: number;
  /** The number of rows across all pages. */
  readonly total: number;
  /** Called when a page button is clicked, with the 1-based page. */
  readonly onPageChange: (page: number) => void;
  /** Shows the rows-per-page select; called with the chosen size. */
  readonly onPageSizeChange?: (size: number) => void;
  /**
   * The sizes the rows-per-page select offers; the current size is added when missing.
   * @default [10, 25, 50]
   */
  readonly pageSizes?: readonly number[];
  /** Classes for the pager. */
  readonly className?: string;
}
/** First / prev / numbered pages / next / last, "1–10 of N", page size. */
export declare function MembersPager({ page, pageSize, total, onPageChange, onPageSizeChange, pageSizes, className }: MembersPagerProps): import("react/jsx-runtime").JSX.Element;
/** A compact role select; also used by the invite form. */
export declare function RoleSelect({ roles, value, onValueChange, disabled, label, className }: {
  /** The roles to choose from. */
  readonly roles: readonly Role[];
  /** The selected role id. */
  readonly value: string;
  /** Called when a role is picked, with its id. */
  readonly onValueChange: (roleId: string) => void;
  /** Whether the select is disabled. */
  readonly disabled?: boolean;
  /**
   * The select's accessible name.
   * @default "Role"
   */
  readonly label?: string;
  /** Classes for the trigger. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface MembersTableProps {
  /** The roles each member can be given, for the role select and the role filter. */
  readonly roles: readonly Role[];
  /** Controlled rows. Without them the table loads `adapter.listMembers()` and keeps its own copy. */
  readonly members?: readonly Member[];
  /** Called after a role change or removal, with the new member list. */
  readonly onMembersChange?: (members: readonly Member[]) => void;
  /** The team adapter calls this table uses; the provider's adapter when omitted. */
  readonly adapter?: Pick<TeamAdapter, "listMembers" | "updateMemberRole" | "removeMember" | "resendInvite">;
  /**
   * The role whose last active holder cannot be demoted or removed.
   * @default "owner"
   */
  readonly ownerRoleId?: string;
  /**
   * Rows per page at first; the user can change it from the pager.
   * @default 10
   */
  readonly pageSize?: number;
  /** The search text, controlled; pair with `onQueryChange`. */
  readonly query?: string;
  /** Called when the search text changes, with the new text. */
  readonly onQueryChange?: (query: string) => void;
  /** The 1-based page, controlled; pair with `onPageChange`. */
  readonly page?: number;
  /** Called when the page changes, with the 1-based page. */
  readonly onPageChange?: (page: number) => void;
  /** Toolbar end slot (an Invite button). */
  readonly actions?: ReactNode;
  /** Replace the identity cell. */
  readonly renderMember?: (member: Member) => ReactNode;
  /** Classes for the table's outer element. */
  readonly className?: string;
  /** Classes for the toolbar, the table, each row and the pager. */
  readonly classNames?: {
    readonly toolbar?: string;
    readonly table?: string;
    readonly row?: string;
    readonly pager?: string;
  };
}
/** The team members list: search and role filter, a role select and row menu per member, and pagination; changes go through the adapter. */
export declare function MembersTable({ roles, members: controlled, onMembersChange, adapter, ownerRoleId, pageSize: initialPageSize, query: queryProp, onQueryChange, page: pageProp, onPageChange, actions, renderMember, className, classNames }: MembersTableProps): import("react/jsx-runtime").JSX.Element;
//#endregion