"use client";
import { changeCount, diffRoles, setGrants, toggleGrant, toggleGroup } from "../core/roles.js";
import { useCallback, useMemo, useState } from "react";
//#region src/react/use-roles.ts
/** Edits a working copy of roles over a saved baseline, keeping permission dependencies whole and tracking the unsaved changes. */
function useRoleMatrix(options) {
	const { catalog, onRolesChange } = options;
	const [internal, setInternal] = useState(() => options.defaultRoles ?? options.roles ?? []);
	const [ownBaseline, setOwnBaseline] = useState(() => options.baseline ?? options.roles ?? options.defaultRoles ?? []);
	const roles = options.roles ?? internal;
	const baseline = options.baseline ?? ownBaseline;
	const update = useCallback((next) => {
		if (options.roles === void 0) setInternal(next);
		onRolesChange?.(next);
	}, [options.roles, onRolesChange]);
	const edit = (roleId, fn) => update(roles.map((r) => r.id === roleId ? fn(r) : r));
	const changes = useMemo(() => diffRoles(baseline, roles), [baseline, roles]);
	return {
		roles,
		catalog,
		changes,
		dirty: changeCount(changes),
		toggle: (roleId, permissionId) => edit(roleId, (r) => toggleGrant(r, catalog, permissionId)),
		toggleGroup: (roleId, ids) => edit(roleId, (r) => toggleGroup(r, catalog, ids)),
		set: (roleId, ids, on) => edit(roleId, (r) => setGrants(r, catalog, ids, on)),
		changed: (roleId, permissionId) => changes.some((c) => c.roleId === roleId && (c.granted.includes(permissionId) || c.revoked.includes(permissionId))),
		discard: () => update(baseline),
		commit: () => setOwnBaseline(roles)
	};
}
//#endregion
export { useRoleMatrix };
