//#region src/core/checkbox-group.ts
/** The parent's state from counts: checked when every child is ticked, indeterminate when some but not all are. */
function parentCheckboxStateOfCount(total, ticked) {
	return {
		checked: ticked === total,
		indeterminate: ticked !== total && ticked > 0
	};
}
/** The parent's state: checked when every child is ticked, indeterminate when some but not all are. */
function parentCheckboxState(allValues, value) {
	return parentCheckboxStateOfCount(allValues.length, value.length);
}
/** All, some or none of `total` ticked: the one reading of "a parent over many boxes" the form kit's permission matrix and auth's role matrix share. */
function parentTriState(total, ticked) {
	if (ticked === 0) return "none";
	return parentCheckboxStateOfCount(total, ticked).checked ? "all" : "some";
}
/** The group's next value after the parent is activated, and the cycle to keep. */
function toggleParent({ allValues, value, cycle, isDisabled }) {
	const { picked, status } = cycle;
	const none = allValues.filter((v) => isDisabled(v) && picked.includes(v));
	const all = allValues.filter((v) => !isDisabled(v) || picked.includes(v));
	if (picked.length === all.length || picked.length === 0) return {
		value: value.length === all.length ? none : all,
		cycle
	};
	if (status === "mixed") return {
		value: all,
		cycle: {
			picked,
			status: "on"
		}
	};
	if (status === "on") return {
		value: none,
		cycle: {
			picked,
			status: "off"
		}
	};
	return {
		value: [...picked],
		cycle: {
			picked,
			status: "mixed"
		}
	};
}
/** The group's value after the child `childValue` is ticked or cleared, and the cycle to keep (a hand arrangement resets the parent's cycle). */
function toggleChild(value, childValue, checked) {
	const next = value.slice();
	if (checked) next.push(childValue);
	else {
		const index = next.indexOf(childValue);
		if (index !== -1) next.splice(index, 1);
	}
	return {
		value: next,
		cycle: {
			picked: next,
			status: "mixed"
		}
	};
}
/** The id of the root element (the `role="checkbox"`) of the child checkbox `childValue` under the parent `parentId`; the parent's `aria-controls` lists them. A child's hidden input has its own id, which a label's `for` points at. */
function parentChildId(parentId, childValue) {
	return `${parentId}-${childValue}`;
}
/** The parent's `aria-controls`: the ids of every child. */
function parentControls(parentId, allValues) {
	return allValues.map((v) => parentChildId(parentId, v)).join(" ");
}
/** Two arrays hold the same items in the same order. */
function sameItems(a, b) {
	return a.length === b.length && a.every((item, index) => item === b[index]);
}
//#endregion
export { parentCheckboxState, parentCheckboxStateOfCount, parentChildId, parentControls, parentTriState, sameItems, toggleChild, toggleParent };
