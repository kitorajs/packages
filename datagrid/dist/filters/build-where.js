//#region src/filters/build-where.ts
/**
* Merge per-field WhereInput partials into a single WhereInput.
*
* Strategy: shallow merge — later partials win for conflicting keys. Works
* for the common case where each filter targets a different field;
* conflicting filters on the same field are caller's responsibility.
*
* Returns `undefined` when there are no filters and no search query so
* callers can omit `.where(...)` from their query builder cleanly.
*/
function buildWhere({ filters, fields, search }) {
	const partials = [];
	if (search?.value && search.config) partials.push(search.config.toWhere(search.value));
	for (const cond of filters) {
		const field = fields.find((f) => f.id === cond.fieldId);
		if (!field) continue;
		const toWhere = field.toWhere;
		const partial = toWhere(cond);
		if (partial && Object.keys(partial).length > 0) partials.push(partial);
	}
	if (partials.length === 0) return void 0;
	return Object.assign({}, ...partials);
}
//#endregion
export { buildWhere };
