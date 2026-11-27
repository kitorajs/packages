import { GrantState, Permission, PermissionGroup, Role, TeamAdapter } from "../../core/roles.js";
import "../../core/index.js";
import { RoleMatrixApi, UseRoleMatrixOptions } from "../../react/use-roles.js";
import "../../react/index.js";
import { ReactNode } from "react";
//#region src/ui/team/role-matrix.d.ts
interface MatrixContextValue {
  readonly matrix: RoleMatrixApi;
  readonly collapsed: ReadonlySet<string>;
  readonly toggleCollapsed: (group: string) => void;
}
/** The enclosing `<RoleMatrix.Root>`'s state: the matrix api and the collapsed groups. */
export declare function useRoleMatrixContext(): MatrixContextValue;
interface RootProps {
  /** The matrix state from `useRoleMatrix`, shared with every part inside. */
  readonly matrix: RoleMatrixApi;
  /**
   * Groups collapsed at first.
   * @default []
   */
  readonly defaultCollapsed?: readonly string[];
  /** Classes for the matrix frame. */
  readonly className?: string;
  /** The matrix parts: `Table` and `Footer`. */
  readonly children: ReactNode;
}
/** The role matrix's root: holds the matrix state and the collapsed groups for every part inside. */
declare function Root({ matrix, defaultCollapsed, className, children }: RootProps): import("react/jsx-runtime").JSX.Element;
/** The role matrix's scrolling `role="grid"` table; arrow keys move between cells with one tab stop for the grid. */
declare function Table({ className, children, label }: {
  /** Classes for the scroll container. */
  readonly className?: string;
  /** The table's sections: `Header` and one `Group` per permission group. */
  readonly children: ReactNode;
  /**
   * The grid's accessible name.
   * @default "Permissions by role"
   */
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The role matrix's sticky header row: the corner cell, then one column per role with its name, lock and permission count. */
declare function Header({ className, corner, renderRole }: {
  /** Classes for the `<thead>`. */
  readonly className?: string;
  /**
   * The top-left cell's content.
   * @default "Permission"
   */
  readonly corner?: ReactNode;
  /** Replaces a role column's name and lock icon (the permission count stays). */
  readonly renderRole?: (role: Role) => ReactNode;
}): import("react/jsx-runtime").JSX.Element;
interface CellProps {
  /** The role this cell's column belongs to; a locked role's cell is read-only. */
  readonly role: Role;
  /** The cell's column index, for roving focus. */
  readonly col: number;
  /** What the cell grants, used in its accessible name ("Edit projects for Admin"). */
  readonly label: string;
  /** Whether the role has all, some or none of the cell's permissions. */
  readonly state: GrantState;
  /** The row's key, for roving focus. */
  readonly rowKey: string;
  /** Whether the cell differs from the saved baseline; highlights it. */
  readonly changed?: boolean;
  /** Called when the cell is clicked on a role that is not locked. */
  readonly onToggle: () => void;
  /** Classes for the `<td>`. */
  readonly className?: string;
}
/** One focusable checkbox cell; also used for a group's tri-state header cell. */
declare function Cell({ role, col, label, state, rowKey, changed, onToggle, className }: CellProps): import("react/jsx-runtime").JSX.Element;
/** A permission row of the role matrix: its label, description tooltip and id, then one checkbox cell per role. */
declare function Row({ permission, rowKey, className }: {
  /** The permission the row grants. */
  readonly permission: Permission;
  /** The row's key for roving focus; the permission's id when omitted. */
  readonly rowKey?: string;
  /** Classes for the `<tr>`. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
interface GroupProps {
  /** The group to show: its heading row and its permissions. */
  readonly group: PermissionGroup;
  /** Kept for compatibility; ignored. The roving grid gives the first cell the initial tab stop. */
  readonly first?: boolean;
  /** Classes for the group's `<tbody>`. */
  readonly className?: string;
  /** Rows to show instead of one `Row` per permission. */
  readonly children?: ReactNode;
}
/** A collapsible group of the role matrix: a header row with tri-state cells per role, then its permission rows. */
declare function Group({ group, className, children }: GroupProps): import("react/jsx-runtime").JSX.Element;
export interface RoleMatrixFooterProps {
  /** Where saves go; defaults to the provider's team adapter. */
  readonly adapter?: Pick<TeamAdapter, "saveRoles">;
  /** After a successful save. */
  readonly onSaved?: (roles: readonly Role[]) => void;
  /** Classes for the footer bar; on the `RoleMatrix` preset, for the outer frame. */
  readonly className?: string;
}
/** "N unsaved changes · Discard · Save". Hidden while nothing changed. */
declare function Footer({ adapter, onSaved, className }: RoleMatrixFooterProps): import("react/jsx-runtime").JSX.Element | null;
/** The matrix parts. */
export declare const RoleMatrixParts: {
  Root: typeof Root;
  Table: typeof Table;
  Header: typeof Header;
  Group: typeof Group;
  Row: typeof Row;
  Cell: typeof Cell;
  Footer: typeof Footer;
};
export interface RoleMatrixProps extends UseRoleMatrixOptions, RoleMatrixFooterProps {
  /** Groups collapsed at first, by name. */
  readonly defaultCollapsed?: readonly string[];
  /** Classes for the table, the header row and the footer. */
  readonly classNames?: {
    readonly table?: string;
    readonly header?: string;
    readonly footer?: string;
  };
}
/** The preset: header, every group, footer — built only from `RoleMatrix.*` parts. */
declare function RoleMatrixPreset({ adapter, onSaved, defaultCollapsed, className, classNames, ...options }: RoleMatrixProps): import("react/jsx-runtime").JSX.Element;
/** `<RoleMatrix />` is the preset; `<RoleMatrix.Root>` and friends are its parts. */
export declare const RoleMatrix: typeof RoleMatrixPreset & {
  Root: typeof Root;
  Table: typeof Table;
  Header: typeof Header;
  Group: typeof Group;
  Row: typeof Row;
  Cell: typeof Cell;
  Footer: typeof Footer;
};
//#endregion
export {};