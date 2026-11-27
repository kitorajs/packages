//#region src/ui/page-size-choices.ts
/**
* The page sizes a datagrid size picker offers: the given options, plus the current size when it is not one of them (a provider's
* `defaultPageSize`, or `Infinity` for "All"), so the picker always shows what the grid uses, as the menu it replaced did.
*/
function pageSizeChoices(options, current) {
	return options.includes(current) ? options : [...options, current].toSorted((a, b) => a - b);
}
//#endregion
export { pageSizeChoices };
