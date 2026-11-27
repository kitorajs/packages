import { boundsContain, distanceMeters } from "./geo.js";
import { foldText } from "./geocoder.js";
//#region src/core/locator.ts
/** Filter and order `items` for the list. Without an origin the input order is kept. */
function locate(items, query = {}) {
	const text = foldText(query.text?.trim() ?? "");
	const tags = query.tags ?? [];
	const out = [];
	for (const item of items) {
		if (text && !foldText(`${item.name} ${item.address ?? ""}`).includes(text)) continue;
		if (tags.some((t) => !item.tags?.includes(t))) continue;
		if (query.within && !boundsContain(query.within, item.location)) continue;
		out.push({
			item,
			distance: query.origin ? distanceMeters(query.origin, item.location) : null
		});
	}
	if (query.origin) out.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
	return out;
}
//#endregion
export { locate };
