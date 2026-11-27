//#region src/define-panels.ts
/**
* Identity wrapper that preserves the registry's exact key types and
* pairs them with a `spec` factory for typesafe spec construction.
* The returned `panels` field is what you pass to `<Tabster panels>`.
*/
function defineTabsterPanels(panels) {
	return {
		panels,
		spec: (s) => s,
		specs: (arr) => [...arr]
	};
}
//#endregion
export { defineTabsterPanels };
