import { createPopupHandleStore } from "@kitora/primitives/core";
//#region src/react/handle.ts
/**
* Creates a handle; create it at module or component scope and pass it to both the triggers and the overlay. The state is
* `@kitora/primitives`' popup handle store (the one implementation every popup handle shares: popover, dialog, menu and the
* rest); this adapts it to the overlay's own `open(payload, opener)` / `getSnapshot` shape.
*/
function createOverlayHandle() {
	const store = createPopupHandleStore();
	let source = store.getState();
	let state = project(source);
	return {
		open: (payload, opener = null) => store.openWithPayload(payload, opener),
		close: () => store.request(false),
		getSnapshot: () => {
			const current = store.getState();
			if (current !== source) {
				source = current;
				state = project(current);
			}
			return state;
		},
		subscribe: store.subscribe
	};
}
function project(snapshot) {
	return {
		open: snapshot.open,
		payload: snapshot.payload ? { value: snapshot.payload.value } : null,
		opener: snapshot.opener
	};
}
//#endregion
export { createOverlayHandle };
