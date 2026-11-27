//#region src/core/thread.ts
/** Key of the virtual parent of first messages in `children` / `selected`. */
const ROOT_KEY = "$root";
/** A thread with no messages. */
const emptyThread = () => ({
	messages: {},
	children: {},
	selected: {}
});
const keyOf = (parentId) => parentId ?? "$root";
/** The selected child of `parentKey`, falling back to the newest; undefined at a leaf. */
function selectedChild(thread, parentKey) {
	const kids = thread.children[parentKey];
	if (!kids || kids.length === 0) return void 0;
	const chosen = thread.selected[parentKey];
	return chosen !== void 0 && kids.includes(chosen) ? chosen : kids[kids.length - 1];
}
/** The visible conversation: root → leaf along the selected branches. */
function activePath(thread) {
	const out = [];
	let key = ROOT_KEY;
	for (;;) {
		const id = selectedChild(thread, key);
		const message = id === void 0 ? void 0 : thread.messages[id];
		if (!message) return out;
		out.push(message);
		key = message.id;
	}
}
/** The messages from the root down to and including `id`, oldest first; empty for an unknown id. */
function pathTo(thread, id) {
	const out = [];
	let current = thread.messages[id];
	while (current) {
		out.unshift(current);
		current = current.parentId === null ? void 0 : thread.messages[current.parentId];
	}
	return out;
}
/** Adds `message` under its parent and selects it, so the new branch becomes the visible one. */
function appendMessage(thread, message) {
	const key = keyOf(message.parentId);
	return {
		messages: {
			...thread.messages,
			[message.id]: message
		},
		children: {
			...thread.children,
			[key]: [...thread.children[key] ?? [], message.id]
		},
		selected: {
			...thread.selected,
			[key]: message.id
		}
	};
}
/** Replaces one message through `update`; an unknown id returns the thread unchanged. */
function updateMessage(thread, id, update) {
	const message = thread.messages[id];
	if (!message) return thread;
	return {
		...thread,
		messages: {
			...thread.messages,
			[id]: update(message)
		}
	};
}
/** The siblings of a message (the alternatives at its fork) and its position among them. */
function siblingsOf(thread, id) {
	const message = thread.messages[id];
	if (!message) return {
		index: 0,
		count: 0,
		ids: []
	};
	const ids = thread.children[keyOf(message.parentId)] ?? [];
	return {
		index: Math.max(0, ids.indexOf(id)),
		count: ids.length,
		ids
	};
}
/** Makes `id` the selected alternative at its fork; its own selected descendants come back with it. */
function selectBranch(thread, id) {
	const message = thread.messages[id];
	if (!message) return thread;
	return {
		...thread,
		selected: {
			...thread.selected,
			[keyOf(message.parentId)]: id
		}
	};
}
/** Steps to the previous (-1) or next (+1) alternative of `id`, clamped at the ends. */
function stepBranch(thread, id, delta) {
	const { index, ids } = siblingsOf(thread, id);
	const target = ids[Math.min(ids.length - 1, Math.max(0, index + delta))];
	return target === void 0 ? thread : selectBranch(thread, target);
}
/** Builds a thread from a linear list (each message's parentId must point at the one before). */
function threadFrom(messages) {
	const byId = {};
	const children = {};
	const selected = {};
	for (const message of messages) {
		const key = keyOf(message.parentId);
		byId[message.id] = message;
		(children[key] ??= []).push(message.id);
		selected[key] = message.id;
	}
	return {
		messages: byId,
		children,
		selected
	};
}
//#endregion
export { ROOT_KEY, activePath, appendMessage, emptyThread, pathTo, selectBranch, siblingsOf, stepBranch, threadFrom, updateMessage };
