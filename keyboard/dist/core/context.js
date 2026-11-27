//#region src/core/context.ts
/** Creates an empty context key store. */
function createContextKeys() {
	const stacks = /* @__PURE__ */ new Map();
	const providers = [];
	const listeners = /* @__PURE__ */ new Set();
	const notify = () => {
		for (const listener of listeners) listener();
	};
	const claims = (provider, key) => (provider.keys?.includes(key) ?? false) || provider.prefix !== void 0 && key.startsWith(provider.prefix);
	return {
		get(key) {
			const top = stacks.get(key)?.at(-1);
			if (top) return top.value;
			for (let index = providers.length - 1; index >= 0; index--) {
				const provider = providers[index];
				if (provider && claims(provider, key)) return provider.get(key);
			}
		},
		set(key, value) {
			const entry = { value };
			const stack = stacks.get(key) ?? [];
			stack.push(entry);
			stacks.set(key, stack);
			notify();
			let active = true;
			return () => {
				if (!active) return;
				active = false;
				const current = stacks.get(key);
				const at = current?.indexOf(entry) ?? -1;
				if (current && at >= 0) current.splice(at, 1);
				if (current?.length === 0) stacks.delete(key);
				notify();
			};
		},
		provide(provider) {
			providers.push(provider);
			notify();
			let active = true;
			return () => {
				if (!active) return;
				active = false;
				const at = providers.indexOf(provider);
				if (at >= 0) providers.splice(at, 1);
				notify();
			};
		},
		snapshot() {
			const out = {};
			for (const [key, stack] of stacks) out[key] = stack.at(-1)?.value;
			return out;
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
export { createContextKeys };
