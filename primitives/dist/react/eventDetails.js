//#region src/react/eventDetails.ts
/** Build the details for a change; `custom` properties are spread onto it. */
function createChangeEventDetails(reason, event, trigger, custom) {
	let canceled = false;
	let propagation = false;
	return {
		reason,
		event: event ?? new Event("kitora"),
		cancel() {
			canceled = true;
		},
		allowPropagation() {
			propagation = true;
		},
		get isCanceled() {
			return canceled;
		},
		get isPropagationAllowed() {
			return propagation;
		},
		trigger,
		...custom
	};
}
/** Build the details for a commit. */
function createGenericEventDetails(reason, event) {
	return {
		reason,
		event: event ?? new Event("kitora")
	};
}
//#endregion
export { createChangeEventDetails, createGenericEventDetails };
