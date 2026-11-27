"use client";
import { grantState, groupPermissions, hasPermission } from "../../core/roles.js";
import { useTeamAdapter } from "../../react/context.js";
import { useAuthAction } from "../../react/use-action.js";
import { useRoleMatrix } from "../../react/use-roles.js";
import { AuthMessage } from "../parts.js";
import { createContext, useContext, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Check, ChevronRight, Info, Lock, Minus } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
import { useRoving } from "@kitora/keyboard/roving";
import { Tooltip, TooltipContent, TooltipTrigger } from "@kitora/ui/tooltip";
//#region src/ui/team/role-matrix.tsx
const MatrixContext = /* @__PURE__ */ createContext(null);
/** The enclosing `<RoleMatrix.Root>`'s state: the matrix api and the collapsed groups. */
function useRoleMatrixContext() {
	const ctx = useContext(MatrixContext);
	if (!ctx) throw new Error("RoleMatrix parts must be inside <RoleMatrix.Root>");
	return ctx;
}
/** The role matrix's root: holds the matrix state and the collapsed groups for every part inside. */
function Root({ matrix, defaultCollapsed = [], className, children }) {
	const [collapsed, setCollapsed] = useState(() => new Set(defaultCollapsed));
	const toggleCollapsed = (group) => setCollapsed((prev) => {
		const next = new Set(prev);
		if (next.has(group)) next.delete(group);
		else next.add(group);
		return next;
	});
	return /* @__PURE__ */ jsx(MatrixContext.Provider, {
		value: {
			matrix,
			collapsed,
			toggleCollapsed
		},
		children: /* @__PURE__ */ jsx("div", {
			"data-slot": "role-matrix",
			"data-dirty": matrix.dirty > 0 ? "" : void 0,
			className: cn("flex min-h-0 flex-col overflow-hidden rounded-lg border bg-card text-[13px]", className),
			children
		})
	});
}
/** The role matrix's scrolling `role="grid"` table; arrow keys move between cells with one tab stop for the grid. */
function Table({ className, children, label = "Permissions by role" }) {
	const { matrix } = useRoleMatrixContext();
	const { ref } = useRoving({
		layout: "grid",
		columns: Math.max(1, matrix.roles.length),
		typeahead: false
	});
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "role-matrix-scroll",
		className: cn("min-h-0 flex-1 overflow-auto", className),
		children: /* @__PURE__ */ jsx("table", {
			ref,
			role: "grid",
			"aria-label": label,
			className: "w-full border-separate border-spacing-0",
			children
		})
	});
}
const FIRST_COL = "sticky left-0 z-10 bg-card";
/** The role matrix's sticky header row: the corner cell, then one column per role with its name, lock and permission count. */
function Header({ className, corner = "Permission", renderRole }) {
	const { matrix } = useRoleMatrixContext();
	return /* @__PURE__ */ jsx("thead", {
		"data-slot": "role-matrix-header",
		className,
		children: /* @__PURE__ */ jsxs("tr", { children: [/* @__PURE__ */ jsx("th", {
			scope: "col",
			className: cn(FIRST_COL, "top-0 z-20 min-w-[160px] sm:min-w-[220px] border-b px-3 py-2 text-left text-[11.5px] font-medium tracking-wide text-muted-foreground uppercase"),
			children: corner
		}), matrix.roles.map((role) => /* @__PURE__ */ jsxs("th", {
			scope: "col",
			"data-role": role.id,
			"data-locked": role.locked ? "" : void 0,
			className: "sticky top-0 z-10 min-w-[88px] border-b bg-card px-2 py-2 text-center text-[12.5px] font-semibold",
			children: [renderRole ? renderRole(role) : /* @__PURE__ */ jsxs("span", {
				className: "inline-flex items-center gap-1",
				children: [role.name, role.locked ? /* @__PURE__ */ jsx(Lock, {
					className: "size-3 text-muted-foreground",
					"aria-label": "locked"
				}) : null]
			}), /* @__PURE__ */ jsx("div", {
				className: "text-[11px] font-normal text-muted-foreground tabular-nums",
				children: role.permissions.length
			})]
		}, role.id))] })
	});
}
/** A checkbox look shared by cells and group headers. */
function Box({ state, locked, changed }) {
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": true,
		className: cn("grid size-4 place-items-center rounded-[4px] border transition-colors", state === "none" ? "border-foreground/25 bg-background dark:bg-input/30" : "border-primary bg-primary text-primary-foreground", locked && "opacity-55", changed && "ring-2 ring-amber-400/60 ring-offset-1 ring-offset-card"),
		children: state === "all" ? /* @__PURE__ */ jsx(Check, {
			className: "size-3",
			strokeWidth: 3
		}) : state === "some" ? /* @__PURE__ */ jsx(Minus, {
			className: "size-3",
			strokeWidth: 3
		}) : null
	});
}
/** One focusable checkbox cell; also used for a group's tri-state header cell. */
function Cell({ role, col, label, state, rowKey, changed, onToggle, className }) {
	return /* @__PURE__ */ jsx("td", {
		"data-slot": "role-matrix-cell",
		"data-changed": changed ? "" : void 0,
		className: cn("border-b px-2 py-1 text-center", changed && "bg-amber-400/10", className),
		children: /* @__PURE__ */ jsx("button", {
			type: "button",
			role: "checkbox",
			"data-matrix-cell": "",
			"data-roving-item": "",
			"data-row": rowKey,
			"data-col": col,
			"data-state": state,
			"aria-checked": state === "all" ? true : state === "some" ? "mixed" : false,
			"aria-readonly": role.locked || void 0,
			"aria-label": `${label} for ${role.name}`,
			onClick: () => {
				if (!role.locked) onToggle();
			},
			className: cn("inline-grid size-6 place-items-center rounded outline-none focus-visible:ring-2 focus-visible:ring-ring/50", role.locked ? "cursor-not-allowed" : "cursor-pointer hover:bg-muted"),
			children: /* @__PURE__ */ jsx(Box, {
				state,
				locked: role.locked,
				changed
			})
		})
	});
}
/** A permission row of the role matrix: its label, description tooltip and id, then one checkbox cell per role. */
function Row({ permission, rowKey, className }) {
	const { matrix } = useRoleMatrixContext();
	const key = rowKey ?? permission.id;
	return /* @__PURE__ */ jsxs("tr", {
		"data-slot": "role-matrix-row",
		"data-permission": permission.id,
		className: cn("group/row hover:[&>td]:bg-muted/40", className),
		children: [/* @__PURE__ */ jsxs("th", {
			scope: "row",
			className: cn(FIRST_COL, "border-b py-1 pr-3 pl-8 text-left font-normal group-hover/row:bg-muted/40"),
			children: [/* @__PURE__ */ jsxs("span", {
				className: "inline-flex items-center gap-1.5",
				children: [permission.label, permission.description ? /* @__PURE__ */ jsxs(Tooltip, { children: [/* @__PURE__ */ jsx(TooltipTrigger, {
					render: /* @__PURE__ */ jsx("button", {
						type: "button",
						"aria-label": `About ${permission.label}`,
						className: "inline-grid size-4 place-items-center rounded text-muted-foreground hover:text-foreground"
					}),
					children: /* @__PURE__ */ jsx(Info, { className: "size-3" })
				}), /* @__PURE__ */ jsx(TooltipContent, {
					className: "max-w-64",
					children: permission.description
				})] }) : null]
			}), /* @__PURE__ */ jsx("span", {
				className: "ml-2 font-mono text-[11px] text-muted-foreground",
				children: permission.id
			})]
		}), matrix.roles.map((role, col) => /* @__PURE__ */ jsx(Cell, {
			role,
			col,
			rowKey: key,
			label: permission.label,
			state: hasPermission(role, permission.id) ? "all" : "none",
			changed: matrix.changed(role.id, permission.id),
			onToggle: () => matrix.toggle(role.id, permission.id)
		}, role.id))]
	});
}
/** A collapsible group of the role matrix: a header row with tri-state cells per role, then its permission rows. */
function Group({ group, className, children }) {
	const { matrix, collapsed, toggleCollapsed } = useRoleMatrixContext();
	const open = !collapsed.has(group.name);
	const ids = group.permissions.map((p) => p.id);
	const rowKey = `group:${group.name}`;
	return /* @__PURE__ */ jsxs("tbody", {
		"data-slot": "role-matrix-group",
		"data-group": group.name,
		"data-open": open ? "" : void 0,
		className,
		children: [/* @__PURE__ */ jsxs("tr", {
			className: "bg-muted/40",
			children: [/* @__PURE__ */ jsx("th", {
				scope: "rowgroup",
				className: cn(FIRST_COL, "border-b bg-muted/60 px-2 py-1 text-left"),
				children: /* @__PURE__ */ jsxs(Button, {
					variant: "ghost",
					size: "xs",
					"aria-expanded": open,
					onClick: () => toggleCollapsed(group.name),
					className: "gap-1 px-1 text-[12.5px] font-semibold text-foreground",
					children: [
						/* @__PURE__ */ jsx(ChevronRight, {
							className: cn("size-3.5 text-muted-foreground transition-transform", open && "rotate-90"),
							"aria-hidden": true
						}),
						group.name,
						/* @__PURE__ */ jsx("span", {
							className: "font-normal text-muted-foreground tabular-nums",
							children: group.permissions.length
						})
					]
				})
			}), matrix.roles.map((role, col) => /* @__PURE__ */ jsx(Cell, {
				role,
				col,
				rowKey,
				label: `All ${group.name}`,
				state: grantState(role, ids),
				changed: ids.some((id) => matrix.changed(role.id, id)),
				onToggle: () => matrix.toggleGroup(role.id, ids),
				className: "bg-muted/60"
			}, role.id))]
		}), open ? children ?? group.permissions.map((p) => /* @__PURE__ */ jsx(Row, { permission: p }, p.id)) : null]
	});
}
/** "N unsaved changes · Discard · Save". Hidden while nothing changed. */
function Footer({ adapter, onSaved, className }) {
	const { matrix } = useRoleMatrixContext();
	const team = useTeamAdapter(adapter);
	const save = useAuthAction(team.saveRoles);
	const [savedAt, setSavedAt] = useState(false);
	if (matrix.dirty === 0) return savedAt ? /* @__PURE__ */ jsx("div", {
		"data-slot": "role-matrix-footer",
		className: cn("border-t px-3 py-1.5", className),
		children: /* @__PURE__ */ jsx("span", {
			role: "status",
			className: "text-[12px] text-muted-foreground",
			children: "All changes saved"
		})
	}) : null;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "role-matrix-footer",
		className: cn("flex items-center gap-2 border-t bg-amber-400/8 px-3 py-1.5", className),
		children: [
			/* @__PURE__ */ jsxs("span", {
				role: "status",
				className: "text-[12.5px] tabular-nums",
				children: [
					/* @__PURE__ */ jsx("strong", {
						className: "font-semibold",
						children: matrix.dirty
					}),
					" unsaved ",
					matrix.dirty === 1 ? "change" : "changes",
					" in ",
					matrix.changes.length,
					" ",
					matrix.changes.length === 1 ? "role" : "roles"
				]
			}),
			save.message ? /* @__PURE__ */ jsx(AuthMessage, {
				className: "py-1",
				children: save.message
			}) : null,
			/* @__PURE__ */ jsx("span", { className: "flex-1" }),
			/* @__PURE__ */ jsx(Button, {
				size: "sm",
				variant: "ghost",
				onClick: matrix.discard,
				disabled: save.pending,
				children: "Discard"
			}),
			/* @__PURE__ */ jsx(Button, {
				size: "sm",
				disabled: save.pending,
				onClick: async () => {
					if ((await save.run({ changes: matrix.changes }))?.ok) {
						matrix.commit();
						setSavedAt(true);
						onSaved?.(matrix.roles);
					}
				},
				children: save.pending ? "Saving…" : "Save changes"
			})
		]
	});
}
/** The matrix parts. */
const RoleMatrixParts = {
	Root,
	Table,
	Header,
	Group,
	Row,
	Cell,
	Footer
};
/** The preset: header, every group, footer — built only from `RoleMatrix.*` parts. */
function RoleMatrixPreset({ adapter, onSaved, defaultCollapsed, className, classNames, ...options }) {
	const matrix = useRoleMatrix(options);
	return /* @__PURE__ */ jsxs(Root, {
		matrix,
		defaultCollapsed,
		className,
		children: [/* @__PURE__ */ jsxs(Table, {
			className: classNames?.table,
			children: [/* @__PURE__ */ jsx(Header, { className: classNames?.header }), groupPermissions(matrix.catalog).map((group) => /* @__PURE__ */ jsx(Group, { group }, group.name))]
		}), /* @__PURE__ */ jsx(Footer, {
			adapter,
			onSaved,
			className: classNames?.footer
		})]
	});
}
/** `<RoleMatrix />` is the preset; `<RoleMatrix.Root>` and friends are its parts. */
const RoleMatrix = /* @__PURE__ */ Object.assign(RoleMatrixPreset, RoleMatrixParts);
//#endregion
export { RoleMatrix, RoleMatrixParts, useRoleMatrixContext };
