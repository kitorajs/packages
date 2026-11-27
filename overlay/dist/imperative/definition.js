//#region src/imperative/definition.ts
/**
* Declares an overlay. An identity function: its job is the type — `P` and `R`
* are inferred from `render`'s annotations or given explicitly
* (`defineOverlay<{ userId: string }, User>({ … })`) and then travel with the
* value into every `open` call.
*/
function defineOverlay(definition) {
	return definition;
}
//#endregion
export { defineOverlay };
