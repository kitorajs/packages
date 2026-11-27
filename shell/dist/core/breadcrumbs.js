//#region src/core/breadcrumbs.ts
/** A source that always answers the same trail (a page that knows its own crumbs). */
function staticCrumbSource(crumbs) {
	return { crumbsFor: () => crumbs };
}
/** `web-app` → `Web app`: the fallback label for a path segment. */
function segmentLabel(segment) {
	const words = decodeURIComponent(segment).replace(/[-_]+/g, " ").trim();
	return words.charAt(0).toUpperCase() + words.slice(1);
}
/**
* A source that reads the trail off the URL path: one crumb per segment, the
* href being the path up to it. For a route tree with no nav model at all.
*/
function pathCrumbSource(options = {}) {
	const nonPages = new Set(options.nonPages ?? []);
	return { crumbsFor(location) {
		const segments = (location.split(/[?#]/)[0] ?? "").split("/").filter((s) => s !== "");
		const trail = options.root ? [options.root] : [];
		segments.forEach((segment, i) => {
			const href = `/${segments.slice(0, i + 1).join("/")}`;
			const label = options.labels?.[href] ?? segmentLabel(segment);
			trail.push(nonPages.has(href) ? {
				id: href,
				label
			} : {
				id: href,
				label,
				href
			});
		});
		return trail;
	} };
}
/**
* Fit `crumbs` into `max` visible steps. Keeps the first (where you are in the
* app) and the last `max - 1` (where you are in the page tree); the middle goes
* behind an ellipsis. `max` 1 shows only the current page (a phone header).
*/
function collapseCrumbs(crumbs, max) {
	const limit = Math.max(1, Math.floor(max));
	if (crumbs.length <= limit) return {
		head: crumbs,
		hidden: [],
		tail: []
	};
	if (limit === 1) return {
		head: [],
		hidden: crumbs.slice(0, -1),
		tail: crumbs.slice(-1)
	};
	const tailCount = limit - 1;
	return {
		head: crumbs.slice(0, 1),
		hidden: crumbs.slice(1, crumbs.length - tailCount),
		tail: crumbs.slice(crumbs.length - tailCount)
	};
}
//#endregion
export { collapseCrumbs, pathCrumbSource, segmentLabel, staticCrumbSource };
