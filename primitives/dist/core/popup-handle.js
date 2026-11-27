//#region src/core/popup-handle.ts
/** Equal, or the same plain object or array with identical members: an inline payload literal re-created on every render is not a change. */
function samePayload(a, b) {
	if (Object.is(a, b)) return true;
	if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
	const plain = (value) => Array.isArray(value) || Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null;
	if (!plain(a) || !plain(b) || Array.isArray(a) !== Array.isArray(b)) return false;
	const keysA = Object.keys(a);
	if (keysA.length !== Object.keys(b).length) return false;
	return keysA.every((key) => Object.hasOwn(b, key) && Object.is(a[key], b[key]));
}
function derive(state) {
	const { override, ...rest } = state;
	const detachedPayload = override !== null;
	let payload = override;
	if (!payload) {
		const record = rest.activeTriggerId !== null ? rest.triggers.get(rest.activeTriggerId) : rest.triggers.size === 1 ? [...rest.triggers.values()][0] : void 0;
		payload = record ? { value: record.payload } : null;
	}
	return {
		...rest,
		payload,
		detachedPayload
	};
}
/** Creates an empty popup handle store: closed, no triggers, no binding. */
function createPopupHandleStore() {
	const listeners = /* @__PURE__ */ new Set();
	let override = null;
	let snapshot = derive({
		open: false,
		triggers: /* @__PURE__ */ new Map(),
		activeTriggerId: null,
		opener: null,
		binding: null,
		override
	});
	const commit = (patch) => {
		if ("override" in patch) override = patch.override ?? null;
		const { override: _ignored, ...rest } = patch;
		const next = derive({
			...snapshot,
			...rest,
			override
		});
		if (next.open === snapshot.open && next.triggers === snapshot.triggers && next.activeTriggerId === snapshot.activeTriggerId && next.opener === snapshot.opener && next.detachedPayload === snapshot.detachedPayload && next.binding === snapshot.binding && next.payload?.value === snapshot.payload?.value && next.payload === null === (snapshot.payload === null)) return;
		snapshot = next;
		for (const listener of listeners) listener();
	};
	const triggerIdOf = (element) => {
		if (element === null || element === void 0) return null;
		for (const record of snapshot.triggers.values()) if (record.element === element) return record.id;
		return null;
	};
	const store = {
		getState: () => snapshot,
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		registerTrigger(id, element, payload) {
			const triggers = new Map(snapshot.triggers);
			triggers.set(id, {
				id,
				element,
				payload
			});
			commit({ triggers });
			return () => {
				const current = snapshot.triggers.get(id);
				if (!current || current.element !== element) return;
				const rest = new Map(snapshot.triggers);
				rest.delete(id);
				commit(snapshot.activeTriggerId === id ? {
					triggers: rest,
					activeTriggerId: null
				} : { triggers: rest });
			};
		},
		setTriggerPayload(id, payload) {
			const current = snapshot.triggers.get(id);
			if (!current || samePayload(current.payload, payload)) return;
			current.payload = payload;
			if (snapshot.activeTriggerId !== null ? snapshot.activeTriggerId === id : snapshot.triggers.size === 1 && override === null) commit({});
		},
		triggerIdOf,
		setActiveTrigger(id) {
			commit({
				activeTriggerId: id,
				override: null,
				opener: null
			});
		},
		publishOpen(open) {
			commit({ open });
		},
		setBinding(binding, previous) {
			if (binding === null && previous !== void 0 && snapshot.binding !== previous) return;
			commit({ binding });
		},
		request(open, trigger = null) {
			const binding = snapshot.binding;
			if (binding) {
				binding.request(open, trigger);
				return;
			}
			if (open && trigger !== null) {
				const id = triggerIdOf(trigger);
				commit({
					open,
					activeTriggerId: id,
					override: id === null ? override : null,
					opener: id === null ? trigger : null
				});
			} else commit({ open });
		},
		openFromTrigger(triggerId) {
			const record = snapshot.triggers.get(triggerId);
			if (!record) throw new Error(`kitora: no trigger registered with id "${triggerId}" (a handle opens only a Trigger that was given this handle).`);
			store.request(true, record.element);
		},
		openWithPayload(payload, opener = null) {
			const binding = snapshot.binding;
			if (binding) {
				const before = {
					activeTriggerId: snapshot.activeTriggerId,
					override,
					opener: snapshot.opener
				};
				commit({
					activeTriggerId: null,
					override: { value: payload },
					opener
				});
				if (binding.request(true, null) === false) commit(before);
				return;
			}
			commit({
				open: true,
				activeTriggerId: null,
				override: { value: payload },
				opener
			});
		}
	};
	return store;
}
//#endregion
export { createPopupHandleStore };
