//#region src/define.ts
/**
* Identity helper that preserves literal types for column ids — so column
* lookups and visibility maps autocomplete actual id strings.
*/
function defineColumns() {
	return (columns) => columns;
}
/**
* Identity helper for filter field tuples — preserves literal `id` + `type`
* unions so SavedView filter conditions, header-menu lookups, etc.
* autocomplete the real values.
*
* Generic shape mirrors the reference's `ServerDataTable`:
*   defineFilterFields<TWhere>()([...])  // backend WhereInput parameterized
*   defineFilterFields()([...])           // unknown WhereInput (in-memory etc.)
*/
function defineFilterFields() {
	return (fields) => fields;
}
/** Identity helper for sort options — preserves literal `fieldId` union. */
function defineSortOptions() {
	return (options) => options;
}
/**
* Identity helper for `columnGroups`: leaf ids autocomplete from (and are checked against) the column
* definitions. `defineColumnGroups<typeof columns>()([{ id: 'name', header: 'Name', children: ['first', 'last'] }])`.
*/
function defineColumnGroups() {
	return (groups) => groups;
}
//#endregion
export { defineColumnGroups, defineColumns, defineFilterFields, defineSortOptions };
