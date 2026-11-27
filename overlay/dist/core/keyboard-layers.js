//#region src/core/keyboard-layers.ts
/** A keyboard `LayerSource` over `stack`: the top active entry is the layer on top. */
function keyboardLayerSource(stack) {
	return {
		activeLayerId() {
			const top = stack.top();
			return top ? top.name ?? top.id : null;
		},
		subscribe: (listener) => stack.subscribe(listener)
	};
}
//#endregion
export { keyboardLayerSource };
