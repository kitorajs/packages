//#region src/core/recent.ts
/** Default number of recent searches kept. */
const RECENT_LIMIT = 8;
/**
* Puts `query` first, dropping an earlier copy (case-insensitive) and
* trimming to `limit`. Blank queries leave the list unchanged.
*/
function pushRecent(list, query, limit = 8) {
	const value = query.trim();
	if (!value) return list;
	const key = value.toLowerCase();
	return [value, ...list.filter((item) => item.toLowerCase() !== key)].slice(0, limit);
}
/** A store that lives only as long as the page. */
function memoryRecentStore(initial = []) {
	let list = initial;
	return {
		read: () => list,
		write: (next) => {
			list = next;
		}
	};
}
//#endregion
export { RECENT_LIMIT, memoryRecentStore, pushRecent };
