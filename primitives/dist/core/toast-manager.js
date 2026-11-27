import { createIdGenerator } from "./ids.js";
//#region src/core/toast-manager.ts
/** Creates a toast manager: one per app (or per provider), imported wherever a toast is raised. */
function createToastManager() {
	const listeners = /* @__PURE__ */ new Set();
	const createId = createIdGenerator("toast-m");
	const emit = (event) => {
		for (const listener of listeners) listener(event);
	};
	return {
		" subscribe": (listener) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		add(options) {
			const id = options.id || createId();
			emit({
				action: "add",
				options: {
					...options,
					id,
					transitionStatus: "starting"
				}
			});
			return id;
		},
		close(id) {
			emit({
				action: "close",
				options: { id }
			});
		},
		update(id, updates) {
			emit({
				action: "update",
				options: {
					...updates,
					id
				}
			});
		},
		promise(promise, options) {
			let handled = promise;
			emit({
				action: "promise",
				options: {
					...options,
					promise,
					setPromise(next) {
						handled = next;
					}
				}
			});
			return handled;
		}
	};
}
//#endregion
export { createToastManager };
