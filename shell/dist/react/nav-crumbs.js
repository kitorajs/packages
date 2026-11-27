import { findItem, matchActive } from "@kitora/sidebar";
//#region src/react/nav-crumbs.ts
/** A `CrumbSource` over a sidebar nav. */
function navCrumbSource(nav, options = {}) {
	return { crumbsFor: (location) => breadcrumbsFor(nav, location, options) };
}
/**
* The trail for `location` in `nav`: the root, the section label (when it has
* one and `withSection`), each ancestor, then the active item. Only the root
* (or nothing) when nothing matches, so the header can fall back to a title.
*/
function breadcrumbsFor(nav, location, options = {}) {
	const match = matchActive(nav, location);
	const trail = options.root ? [options.root] : [];
	if (!match) return trail;
	if (options.withSection) {
		const section = nav.find((s) => s.id === match.sectionId);
		if (section && section.label !== "") trail.push({
			id: `section:${section.id}`,
			label: section.label
		});
	}
	for (const id of [...match.ancestors, match.id]) {
		const item = findItem(nav, id);
		if (item) trail.push(item.href === void 0 ? {
			id: item.id,
			label: item.label
		} : {
			id: item.id,
			label: item.label,
			href: item.href
		});
	}
	return trail;
}
//#endregion
export { breadcrumbsFor, navCrumbSource };
