import { getIn } from "./path.js";
//#region src/core/integrity.ts
/** What happens to referencing rows when a referenced row is removed. */
const REFERENCE_ACTIONS = {
	block: "block",
	cascade: "cascade",
	nullify: "nullify"
};
/** Default block message (see {@link ReferenceGuardOptions.message}). */
const defaultReferenceMessage = ({ label, count, noun }) => `“${label}” is used by ${count} ${noun}`;
const lastSegment = (path) => path.split(".").at(-1) ?? path;
/**
* A {@link RemoveGuard} that keeps references between arrays consistent. The
* row's id is read from `idKey`; a row with no id is never referenced.
*/
function referenceGuard(store, opts) {
	return (req) => {
		const id = getIn(req.row, opts.idKey);
		if (typeof id !== "string" && typeof id !== "number") return { allow: true };
		const values = store.getValues();
		const hits = [];
		for (const source of opts.refs) {
			const rows = getIn(values, source.array);
			if (!Array.isArray(rows)) continue;
			rows.forEach((row, index) => {
				for (const key of source.keys) if (getIn(row, key) === id) hits.push({
					source,
					index,
					key
				});
			});
		}
		if (hits.length === 0) return { allow: true };
		const rowsHit = new Set(hits.map((h) => `${h.source.array}.${h.index}`)).size;
		switch (opts.action) {
			case REFERENCE_ACTIONS.block: {
				const labelValue = getIn(req.row, opts.labelKey ?? "label") ?? getIn(req.row, "name") ?? id;
				const noun = opts.refs.length === 1 ? opts.refs[0].noun ?? lastSegment(opts.refs[0].array) : "rows";
				return {
					allow: false,
					reason: (opts.message ?? defaultReferenceMessage)({
						id: String(id),
						label: String(labelValue),
						count: rowsHit,
						noun
					})
				};
			}
			case REFERENCE_ACTIONS.cascade: return {
				allow: true,
				before: () => {
					for (const source of opts.refs) {
						const doomed = [...new Set(hits.filter((h) => h.source === source).map((h) => h.index))].toSorted((a, b) => b - a);
						for (const index of doomed) store.array(source.array).remove(index);
					}
				}
			};
			case REFERENCE_ACTIONS.nullify: return {
				allow: true,
				before: () => {
					for (const h of hits) store.setValue(`${h.source.array}.${h.index}.${h.key}`, null);
				}
			};
		}
	};
}
//#endregion
export { REFERENCE_ACTIONS, defaultReferenceMessage, referenceGuard };
