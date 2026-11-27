//#region src/core/orgchart.ts
/**
* Build the forest from a flat list. A person whose manager is missing becomes a root, and a manager
* cycle is broken at the first person met again, so bad HR data still renders.
*/
function buildOrgForest(people) {
	const byManager = /* @__PURE__ */ new Map();
	const ids = new Set(people.map((p) => p.id));
	for (const p of people) {
		const key = p.managerId !== null && ids.has(p.managerId) && p.managerId !== p.id ? p.managerId : null;
		const list = byManager.get(key) ?? [];
		list.push(p);
		byManager.set(key, list);
	}
	const seen = /* @__PURE__ */ new Set();
	const build = (p) => {
		seen.add(p.id);
		return {
			person: p,
			children: (byManager.get(p.id) ?? []).filter((c) => !seen.has(c.id)).map(build)
		};
	};
	const roots = (byManager.get(null) ?? []).map(build);
	for (const p of people) if (!seen.has(p.id)) roots.push(build(p));
	return roots;
}
/** Ids of everyone above `id`, nearest manager first. */
function managersOf(people, id) {
	const byId = new Map(people.map((p) => [p.id, p]));
	const out = [];
	let cur = byId.get(id)?.managerId ?? null;
	while (cur !== null && !out.includes(cur) && cur !== id) {
		out.push(cur);
		cur = byId.get(cur)?.managerId ?? null;
	}
	return out;
}
/** People matching `query` (case-insensitive, every word must hit some field). Empty query → []. */
function searchOrg(people, query, fields = (p) => [
	p.name,
	p.title,
	p.department
]) {
	const words = query.toLowerCase().split(/\s+/).filter(Boolean);
	if (words.length === 0) return [];
	return people.filter((p) => {
		const hay = fields(p).filter((f) => typeof f === "string").join(" ").toLowerCase();
		return words.every((w) => hay.includes(w));
	}).map((p) => p.id);
}
/** The collapsed set with every manager of `ids` expanded, so all hits are visible. */
function revealInOrg(people, collapsed, ids) {
	const next = new Set(collapsed);
	for (const id of ids) for (const m of managersOf(people, id)) next.delete(m);
	return next;
}
/** Number of people under `node`, at any depth. */
const reportCount = (node) => node.children.reduce((sum, c) => sum + 1 + reportCount(c), 0);
/** Tree accessor for the layout: fixed card size, collapsed managers hide their reports. */
function orgAccess(collapsed, card) {
	return {
		id: (n) => n.person.id,
		children: (n) => collapsed.has(n.person.id) ? [] : n.children,
		size: () => card
	};
}
/** A virtual root above a forest, so several top people lay out as one tree. */
const ORG_ROOT_ID = "__org_root__";
//#endregion
export { ORG_ROOT_ID, buildOrgForest, managersOf, orgAccess, reportCount, revealInOrg, searchOrg };
