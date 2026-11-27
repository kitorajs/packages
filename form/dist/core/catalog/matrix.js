import { parentTriState } from "@kitora/primitives/core";
//#region src/core/catalog/matrix.ts
/** Rows of `rows` that have an answer (a non-empty string or a non-empty list). */
function matrixAnswered(value, rows) {
	if (!value) return 0;
	return rows.filter((r) => {
		const a = value[r];
		return typeof a === "string" ? a !== "" : Array.isArray(a) && a.length > 0;
	}).length;
}
/** Tri-state of a header checkbox: every covered cell has every action, none has any, or a mix. */
const PERMISSION_STATES = [
	"all",
	"none",
	"mixed"
];
function grantsOf(v, role, resource) {
	return v[role]?.[resource] ?? [];
}
function withGrants(v, role, resource, grants) {
	return {
		...v,
		[role]: {
			...v[role],
			[resource]: [...grants]
		}
	};
}
/** Add or remove one action on one (role, resource) cell. `order` (the field's actions) keeps a stable order. */
function togglePermission(v, role, resource, action, order) {
	const cur = grantsOf(v, role, resource);
	const next = cur.includes(action) ? cur.filter((a) => a !== action) : [...cur, action];
	return withGrants(v, role, resource, order ? order.filter((a) => next.includes(a)) : next);
}
/** Grant (`on`) or revoke every action on every resource of one role. */
function setPermissionRow(v, role, resources, actions, on) {
	return resources.reduce((acc, res) => withGrants(acc, role, res, on ? actions : []), v);
}
/** Grant (`on`) or revoke every action on one resource for every role. */
function setPermissionColumn(v, roles, resource, actions, on) {
	return roles.reduce((acc, role) => withGrants(acc, role, resource, on ? actions : []), v);
}
/** Header state over the cells `roles × resources` for `actions`. */
function permissionCellState(v, roles, resources, actions) {
	let have = 0;
	let total = 0;
	for (const role of roles) for (const res of resources) {
		const g = grantsOf(v, role, res);
		for (const a of actions) {
			total++;
			if (g.includes(a)) have++;
		}
	}
	const state = parentTriState(total, have);
	return state === "some" ? "mixed" : state;
}
//#endregion
export { PERMISSION_STATES, matrixAnswered, permissionCellState, setPermissionColumn, setPermissionRow, togglePermission };
