import { parentTriState } from "@kitora/primitives/core";
//#region src/core/roles.ts
/** Permissions grouped by `group`, groups and items in catalog order. */
function groupPermissions(catalog) {
	const groups = /* @__PURE__ */ new Map();
	for (const p of catalog) {
		const list = groups.get(p.group) ?? [];
		list.push(p);
		groups.set(p.group, list);
	}
	return [...groups].map(([name, permissions]) => ({
		name,
		permissions
	}));
}
/** Whether `role` grants `permissionId` directly. */
function hasPermission(role, permissionId) {
	return role.permissions.includes(permissionId);
}
/** All of `ids` granted, some, or none. */
function grantState(role, ids) {
	const granted = ids.filter((id) => role.permissions.includes(id)).length;
	return parentTriState(ids.length, granted);
}
/** Every permission `id` needs, transitively (cycles are tolerated). */
function requiredBy(catalog, id) {
	const out = /* @__PURE__ */ new Set();
	const walk = (pid) => {
		for (const req of catalog.find((p) => p.id === pid)?.requires ?? []) if (!out.has(req)) {
			out.add(req);
			walk(req);
		}
	};
	walk(id);
	return [...out];
}
/** Every permission that needs `id`, transitively. */
function dependentsOf(catalog, id) {
	return catalog.filter((p) => requiredBy(catalog, p.id).includes(id)).map((p) => p.id);
}
/**
* Sets `ids` on or off for a role, keeping dependencies whole: granting adds
* what each needs, revoking removes what needs it. Locked roles are returned
* unchanged. Permission order follows the catalog.
*/
function setGrants(role, catalog, ids, on) {
	if (role.locked) return role;
	const next = new Set(role.permissions);
	for (const id of ids) if (on) [id, ...requiredBy(catalog, id)].forEach((p) => next.add(p));
	else [id, ...dependentsOf(catalog, id)].forEach((p) => next.delete(p));
	return {
		...role,
		permissions: catalog.map((p) => p.id).filter((id) => next.has(id))
	};
}
/** Flips one cell. */
function toggleGrant(role, catalog, id) {
	return setGrants(role, catalog, [id], !hasPermission(role, id));
}
/** A group header click: grants all unless all are granted, then revokes all. */
function toggleGroup(role, catalog, ids) {
	return setGrants(role, catalog, ids, grantState(role, ids) !== "all");
}
/** What changed between two role lists (for "3 unsaved changes" and the save payload). */
function diffRoles(before, after) {
	return after.flatMap((role) => {
		const prev = before.find((r) => r.id === role.id);
		const was = new Set(prev?.permissions ?? []);
		const now = new Set(role.permissions);
		const granted = role.permissions.filter((p) => !was.has(p));
		const revoked = (prev?.permissions ?? []).filter((p) => !now.has(p));
		return granted.length || revoked.length ? [{
			roleId: role.id,
			granted,
			revoked
		}] : [];
	});
}
/** Number of changed cells across all roles. */
function changeCount(changes) {
	return changes.reduce((n, c) => n + c.granted.length + c.revoked.length, 0);
}
/** The default `AccessCheck` over a role list. */
function rbacCheck(roles) {
	return (roleId, permissionId) => roles.some((r) => r.id === roleId && r.permissions.includes(permissionId));
}
/** Every status a team member can have. */
const MEMBER_STATUSES = [
	"active",
	"invited",
	"suspended"
];
/** A pragmatic email check (one @, a dot in the domain, no spaces); the server stays the authority. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Splits pasted text (commas, semicolons, spaces, new lines, "Name <a@b.c>") into invite emails. */
function parseInviteEmails(text, existing = []) {
	const taken = new Set(existing.map((e) => e.toLowerCase()));
	const seen = /* @__PURE__ */ new Set();
	const valid = [];
	const invalid = [];
	const duplicates = [];
	const tokens = text.split(/[,;\n]+/).flatMap((part) => {
		const angle = part.match(/<([^>]+)>/);
		return angle?.[1] ? [angle[1]] : part.split(/\s+/);
	}).map((t) => t.trim().replace(/^mailto:/i, "")).filter(Boolean);
	for (const token of tokens) {
		const email = token.toLowerCase();
		if (!EMAIL_PATTERN.test(email)) invalid.push(token);
		else if (taken.has(email) || seen.has(email)) duplicates.push(email);
		else {
			seen.add(email);
			valid.push(email);
		}
	}
	return {
		valid,
		invalid,
		duplicates
	};
}
/** Whether `member` may be removed or have their role changed by the list's actor. */
function memberEditable(member, members, ownerRoleId) {
	if (member.you) return false;
	if (member.roleId === ownerRoleId) return members.filter((m) => m.roleId === ownerRoleId && m.status === "active").length > 1;
	return true;
}
//#endregion
export { EMAIL_PATTERN, MEMBER_STATUSES, changeCount, dependentsOf, diffRoles, grantState, groupPermissions, hasPermission, memberEditable, parseInviteEmails, rbacCheck, requiredBy, setGrants, toggleGrant, toggleGroup };
