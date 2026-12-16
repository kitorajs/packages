//#region src/ui/field-settings.ts
/** The label-row slots and help of one field's settings, to spread on `AuthField` or a form kit field. */
function fieldSlots(settings) {
	if (!settings) return {};
	return {
		help: settings.help,
		labelAddon: settings.labelAddon,
		labelEnd: settings.labelEnd,
		renderHelp: settings.renderHelp,
		helpDisplay: settings.helpDisplay
	};
}
/**
* The `AuthField` props for one field: the app's label and line under it over the screen's own, and the slots and help.
* Spread on an `AuthField` (give it `name` for a help hook) or a field preset such as `NewPasswordField`.
*/
function authFieldProps(settings, own) {
	return {
		label: settings?.label ?? own.label,
		hint: settings?.description ?? own.hint,
		...fieldSlots(settings)
	};
}
//#endregion
export { authFieldProps, fieldSlots };
