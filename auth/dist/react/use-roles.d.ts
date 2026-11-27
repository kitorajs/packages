import { Permission, Role, RoleChange } from "../core/roles.js";
import "../core/index.js";
//#region src/react/use-roles.d.ts
/** Options for {@link useRoleMatrix}: the catalog, the roles (controlled or not) and the saved baseline. */
export interface UseRoleMatrixOptions {
  /** The permission catalog, one row per permission. */
  readonly catalog: readonly Permission[];
  /** The roles being edited, when the caller owns them; pair with `onRolesChange`. */
  readonly roles?: readonly Role[];
  /** The starting roles when the matrix keeps them itself. */
  readonly defaultRoles?: readonly Role[];
  /** Called on every edit, with the new role list. */
  readonly onRolesChange?: (roles: readonly Role[]) => void;
  /** The saved state the diff is measured against. Defaults to the first roles seen. */
  readonly baseline?: readonly Role[];
}
/** A role matrix's working copy, its diff from the baseline, and the edits, from {@link useRoleMatrix}. */
export interface RoleMatrixApi {
  readonly roles: readonly Role[];
  readonly catalog: readonly Permission[];
  readonly changes: readonly RoleChange[];
  readonly dirty: number;
  readonly toggle: (roleId: string, permissionId: string) => void;
  readonly toggleGroup: (roleId: string, permissionIds: readonly string[]) => void;
  readonly set: (roleId: string, permissionIds: readonly string[], on: boolean) => void;
  /** Whether the cell differs from the baseline. */
  readonly changed: (roleId: string, permissionId: string) => boolean;
  readonly discard: () => void;
  /** Makes the current roles the new baseline (call after a successful save). */
  readonly commit: () => void;
}
/** Edits a working copy of roles over a saved baseline, keeping permission dependencies whole and tracking the unsaved changes. */
export declare function useRoleMatrix(options: UseRoleMatrixOptions): RoleMatrixApi;
//#endregion