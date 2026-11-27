import { distanceMeters, parseLngLat } from "./geo.js";
//#region src/core/geocoder.ts
/** Results a search returns when the caller does not say. */
const DEFAULT_RESULT_LIMIT = 6;
/** Lower-case and strip accents, so "zurich" finds "Zürich". */
function foldText(s) {
	return s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
}
const DEFAULT_REVERSE_RADIUS_M = 5e3;
/** Rank of a match: lower is better. Prefix of the label beats a word inside it beats a hit in the second line. */
function matchRank(place, q) {
	const label = foldText(place.label);
	if (label.startsWith(q)) return 0;
	if (label.split(/[\s,()-]+/).some((w) => w.startsWith(q))) return 1;
	if (label.includes(q)) return 2;
	if (place.secondary && foldText(place.secondary).includes(q)) return 3;
	return null;
}
const wait = (ms, signal) => new Promise((resolve, reject) => {
	if (signal.aborted) return reject(signal.reason);
	if (ms <= 0) return resolve();
	const t = setTimeout(resolve, ms);
	signal.addEventListener("abort", () => {
		clearTimeout(t);
		reject(signal.reason);
	}, { once: true });
});
/**
* An in-memory geocoder over a fixed list of places: accent-insensitive
* prefix/word/substring ranking, distance tie-break when `near` is given,
* pasted "lat, lng" answered as a coordinate result, reverse = nearest place
* within a radius. No network, no key. For demos and tests, never production.
*/
function createFakeGeocoder(places, options = {}) {
	const latency = options.latencyMs ?? 0;
	const radius = options.reverseRadiusM ?? DEFAULT_REVERSE_RADIUS_M;
	const fail = () => {
		if (options.failWith) throw new Error(options.failWith);
	};
	return {
		async search(query, { signal, near, limit = 6 }) {
			await wait(latency, signal);
			fail();
			const q = foldText(query.trim());
			if (!q) return [];
			const coord = parseLngLat(query);
			if (coord) return [{
				id: `coord:${coord.lat},${coord.lng}`,
				label: `${coord.lat}, ${coord.lng}`,
				secondary: "Coordinates",
				location: coord,
				kind: "coordinate"
			}];
			const ranked = [];
			for (const place of places) {
				const rank = matchRank(place, q);
				if (rank !== null) ranked.push({
					place,
					rank,
					dist: near ? distanceMeters(near, place.location) : 0
				});
			}
			ranked.sort((a, b) => a.rank - b.rank || a.dist - b.dist || a.place.label.localeCompare(b.place.label));
			return ranked.slice(0, limit).map((r) => r.place);
		},
		async reverse(point, { signal }) {
			await wait(latency, signal);
			fail();
			let best = null;
			let bestDist = radius;
			for (const place of places) {
				const d = distanceMeters(point, place.location);
				if (d <= bestDist) {
					best = place;
					bestDist = d;
				}
			}
			return best;
		}
	};
}
//#endregion
export { DEFAULT_RESULT_LIMIT, createFakeGeocoder, foldText };
