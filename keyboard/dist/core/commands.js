//#region src/core/commands.ts
/** The text of a `Message` now. */
function messageText(message) {
	return typeof message === "function" ? message() : message;
}
/**
* Declares commands as data with their arg types inferred per id (K58, K142):
* `defineCommands({ "nav.goto": { title: "Go to", run: (args: { route: string }) => … } })`.
* The returned object is the input, typed for `createKeyboard<typeof manifest>()`.
*/
function defineCommands(manifest) {
	return manifest;
}
/** Creates an empty registry. */
function createCommandRegistry() {
	const stacks = /* @__PURE__ */ new Map();
	const listeners = /* @__PURE__ */ new Set();
	const notify = () => {
		for (const listener of listeners) listener();
	};
	return {
		get: (id) => stacks.get(id)?.at(-1),
		list: () => [...stacks.values()].flatMap((stack) => stack.slice(-1)),
		add(id, spec, owner) {
			if (id.length === 0 || id.startsWith("-")) throw new Error(`keyboard: command id "${id}" is empty or starts with "-"`);
			const entry = owner === void 0 ? {
				id,
				spec
			} : {
				id,
				spec,
				owner
			};
			const stack = stacks.get(id) ?? [];
			stack.push(entry);
			stacks.set(id, stack);
			notify();
			let active = true;
			return () => {
				if (!active) return;
				active = false;
				const current = stacks.get(id);
				const at = current?.indexOf(entry) ?? -1;
				if (current && at >= 0) current.splice(at, 1);
				if (current?.length === 0) stacks.delete(id);
				notify();
			};
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
	};
}
//#endregion
export { createCommandRegistry, defineCommands, messageText };
