import { AuthResult } from "./errors.js";
//#region src/core/roles.d.ts
/** One entry of the permission catalog, shown as a row of the role matrix. */
export interface Permission {
  /** Stable id, e.g. "billing.manage". */
  readonly id: string;
  readonly label: string;
  /** Group heading in the matrix ("Billing"). */
  readonly group: string;
  readonly description?: string;
  /** Permissions this one needs (granting it grants them; revoking them revokes it). */
  readonly requires?: readonly string[];
}
/** A named set of granted permission ids, shown as a column of the role matrix. */
export interface Role {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  /** Granted permission ids. */
  readonly permissions: readonly string[];
  /** Built-in roles cannot be renamed or deleted. */
  readonly builtIn?: boolean;
  /** Locked roles (Owner) cannot have permissions changed. */
  readonly locked?: boolean;
}
/** The seam for runtime checks; the default reads roles, a host may plug any policy engine. */
export type AccessCheck = (roleId: string, permissionId: string) => boolean;
/** Tri-state of a group (or any set of permissions) within one role. */
export type GrantState = "all" | "some" | "none";
/** One group of the catalog: its heading and its permissions in catalog order. */
export interface PermissionGroup {
  readonly name: string;
  readonly permissions: readonly Permission[];
}
/** Permissions grouped by `group`, groups and items in catalog order. */
export declare function groupPermissions(catalog: readonly Permission[]): PermissionGroup[];
/** Whether `role` grants `permissionId` directly. */
export declare function hasPermission(role: Role, permissionId: string): boolean;
/** All of `ids` granted, some, or none. */
export declare function grantState(role: Role, ids: readonly string[]): GrantState;
/** Every permission `id` needs, transitively (cycles are tolerated). */
export declare function requiredBy(catalog: readonly Permission[], id: string): string[];
/** Every permission that needs `id`, transitively. */
export declare function dependentsOf(catalog: readonly Permission[], id: string): string[];
/**
 * Sets `ids` on or off for a role, keeping dependencies whole: granting adds
 * what each needs, revoking removes what needs it. Locked roles are returned
 * unchanged. Permission order follows the catalog.
 */
export declare function setGrants(role: Role, catalog: readonly Permission[], ids: readonly string[], on: boolean): Role;
/** Flips one cell. */
export declare function toggleGrant(role: Role, catalog: readonly Permission[], id: string): Role;
/** A group header click: grants all unless all are granted, then revokes all. */
export declare function toggleGroup(role: Role, catalog: readonly Permission[], ids: readonly string[]): Role;
/** One role's unsaved edits: the permission ids granted and revoked. */
export interface RoleChange {
  readonly roleId: string;
  readonly granted: readonly string[];
  readonly revoked: readonly string[];
}
/** What changed between two role lists (for "3 unsaved changes" and the save payload). */
export declare function diffRoles(before: readonly Role[], after: readonly Role[]): RoleChange[];
/** Number of changed cells across all roles. */
export declare function changeCount(changes: readonly RoleChange[]): number;
/** The default `AccessCheck` over a role list. */
export declare function rbacCheck(roles: readonly Role[]): AccessCheck;
/** Every status a team member can have. */
export declare const MEMBER_STATUSES: readonly ["active", "invited", "suspended"];
/** A team member's status: one of `MEMBER_STATUSES`. */
export type MemberStatus = (typeof MEMBER_STATUSES)[number];
/** A person on the team, or an invite that is still pending. */
export interface Member {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly roleId: string;
  readonly status: MemberStatus;
  readonly avatarUrl?: string;
  /** Epoch ms of the last sign-in, or of the invite for invited members. */
  readonly lastSeenAt?: number;
  /** The signed-in user; cannot remove themselves or drop their own role in the list. */
  readonly you?: boolean;
}
/** Pasted invite text sorted into valid emails, invalid tokens and duplicates. */
export interface InviteParse {
  readonly valid: readonly string[];
  readonly invalid: readonly string[];
  /** Already members, or repeated in the input. */
  readonly duplicates: readonly string[];
}
/** A pragmatic email check (one @, a dot in the domain, no spaces); the server stays the authority. */
export declare const EMAIL_PATTERN: RegExp;
/** Splits pasted text (commas, semicolons, spaces, new lines, "Name <a@b.c>") into invite emails. */
export declare function parseInviteEmails(text: string, existing?: readonly string[]): InviteParse;
/** Whether `member` may be removed or have their role changed by the list's actor. */
export declare function memberEditable(member: Member, members: readonly Member[], ownerRoleId: string): boolean;
/** Members, roles and invites. */
export interface TeamAdapter {
  listMembers(): Promise<AuthResult<readonly Member[]>>;
  updateMemberRole(input: {
    readonly memberId: string;
    readonly roleId: string;
  }): Promise<AuthResult<Member>>;
  removeMember(input: {
    readonly memberId: string;
  }): Promise<AuthResult>;
  invite(input: {
    readonly emails: readonly string[];
    readonly roleId: string;
    readonly message?: string;
  }): Promise<AuthResult<readonly Member[]>>;
  resendInvite(input: {
    readonly memberId: string;
  }): Promise<AuthResult>;
  saveRoles(input: {
    readonly changes: readonly RoleChange[];
  }): Promise<AuthResult>;
}
//#endregion