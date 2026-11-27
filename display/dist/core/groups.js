//#region src/core/groups.ts
/**
* Splits `items` into runs of consecutive equal `groupOf` values, keeping order. Equal names that
* are not adjacent form separate runs, so a feed sorted by time never reorders to merge headings.
*/
function groupConsecutive(items, groupOf) {
	const out = [];
	for (const item of items) {
		const name = groupOf(item);
		const tail = out[out.length - 1];
		if (tail && tail.name === name) tail.items.push(item);
		else out.push({
			name,
			items: [item]
		});
	}
	return out;
}
//#endregion
export { groupConsecutive };
