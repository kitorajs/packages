import { hasChildren, walkNav } from "./model.js";
import "./derived.js";
//#region src/core/match.ts
/** The path part of a location or href: no query, no hash, no trailing slash (except the root). */
function normalizePath(path) {
	const bare = path.split(/[?#]/)[0] ?? "";
	const trimmed = bare.length > 1 ? bare.replace(/\/+$/, "") : bare;
	return trimmed === "" ? "/" : trimmed;
}
/** True when `pathname` matches segment pattern `pattern` (`:param` one segment, trailing `*` the rest). */
function matchesPattern(pattern, pathname) {
	const want = normalizePath(pattern).split("/").filter(Boolean);
	const have = normalizePath(pathname).split("/").filter(Boolean);
	for (let i = 0; i < want.length; i++) {
		const seg = want[i];
		if (seg === "*" && i === want.length - 1) return have.length >= i;
		if (have[i] === void 0) return false;
		if (seg?.startsWith(":")) continue;
		if (seg !== have[i]) return false;
	}
	return want.length === have.length;
}
/** How well `item` matches `pathname`: null for no match, else a score (higher wins); see the file header. */
function matchScore(item, pathname) {
	const rule = item.match ?? (hasChildren(item) ? "prefix" : "exact");
	const path = normalizePath(pathname);
	if (typeof rule === "function") return rule(path) ? 1 : null;
	if (typeof rule === "object") return matchesPattern(rule.pattern, path) ? 1 + rule.pattern.length : null;
	if (item.href === void 0 || item.external) return null;
	const href = normalizePath(item.href);
	const EXACT_BONUS = 1e6;
	if (path === href) return EXACT_BONUS + href.length;
	if (rule === "exact") return null;
	const prefix = href === "/" ? "/" : `${href}/`;
	return path.startsWith(prefix) ? href.length : null;
}
/** True for a derived row's id (see `derived.ts`). */
const isDerived = (id) => id.includes("::");
/** The most specific match for `pathname` in `sections` (see the file header), or null. */
function matchActive(sections, pathname) {
	const found = { best: null };
	const path = [];
	const walk = (items, sectionId) => {
		for (const item of items) {
			const score = matchScore(item, pathname);
			const best = found.best;
			const wins = best === null || score !== null && (score > best.score || score === best.score && isDerived(best.match.id) && !isDerived(item.id));
			if (score !== null && wins) found.best = {
				score,
				match: {
					id: item.id,
					sectionId,
					ancestors: [...path]
				}
			};
			if (item.children) {
				path.push(item.id);
				walk(item.children, sectionId);
				path.pop();
			}
		}
	};
	for (const section of sections) walk(section.items, section.id);
	return found.best?.match ?? null;
}
/** Every item whose href is `href` (the same page linked twice, from Favourites and from its space). */
function itemsWithHref(sections, href) {
	const want = normalizePath(href);
	const out = [];
	walkNav(sections, (item) => {
		if (item.href !== void 0 && normalizePath(item.href) === want) out.push(item.id);
	});
	return out;
}
//#endregion
export { itemsWithHref, matchActive, matchScore, matchesPattern, normalizePath };
