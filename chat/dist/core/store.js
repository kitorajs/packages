import { toggleReaction } from "./reactions.js";
//#region src/core/store.ts
/** A remote typing signal is dropped after this long without a refresh. */
const TYPING_TTL_MS = 6e3;
/** Our own "still typing" signal is re-sent at most this often while keys keep coming. */
const TYPING_THROTTLE_MS = 3e3;
const defaultId = () => `m_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
/** Creates a chat store over an adapter: optimistic sends with retry, reactions, typing and read receipts. */
function createChatStore({ adapter, selfId, newId = defaultId, now = Date.now }) {
	let state = {
		selfId,
		connected: false,
		users: [],
		channels: [],
		messages: [],
		reads: [],
		typing: []
	};
	const listeners = /* @__PURE__ */ new Set();
	const lastTypingSent = /* @__PURE__ */ new Map();
	let expiryTimer;
	const set = (next) => {
		state = next;
		for (const l of listeners) l();
	};
	const upsert = (message) => {
		const i = state.messages.findIndex((m) => m.id === message.id);
		const messages = i === -1 ? [...state.messages, message] : state.messages.map((m, j) => j === i ? message : m);
		const typing = i === -1 ? state.typing.filter((t) => !(t.channelId === message.channelId && t.userId === message.authorId)) : state.typing;
		set({
			...state,
			messages,
			typing
		});
	};
	const patch = (id, fn) => {
		const m = state.messages.find((x) => x.id === id);
		if (m) upsert(fn(m));
	};
	const scheduleExpiry = () => {
		clearTimeout(expiryTimer);
		const next = Math.min(...state.typing.map((t) => t.until));
		if (!Number.isFinite(next)) return;
		expiryTimer = setTimeout(() => {
			const t = now();
			set({
				...state,
				typing: state.typing.filter((x) => x.until > t)
			});
			scheduleExpiry();
		}, Math.max(0, next - now()));
	};
	const onEvent = (event) => {
		switch (event.type) {
			case "snapshot":
				set({
					...state,
					users: event.users,
					channels: event.channels,
					messages: event.messages,
					reads: event.reads,
					connected: true
				});
				return;
			case "message":
				upsert(event.message);
				return;
			case "typing": {
				if (event.userId === selfId) return;
				const rest = state.typing.filter((t) => !(t.channelId === event.channelId && t.userId === event.userId));
				set({
					...state,
					typing: event.typing ? [...rest, {
						channelId: event.channelId,
						userId: event.userId,
						until: now() + TYPING_TTL_MS
					}] : rest
				});
				scheduleExpiry();
				return;
			}
			case "read": {
				const rest = state.reads.filter((r) => !(r.channelId === event.read.channelId && r.userId === event.read.userId));
				set({
					...state,
					reads: [...rest, event.read]
				});
				return;
			}
			case "presence":
				set({
					...state,
					users: state.users.map((u) => u.id === event.userId ? {
						...u,
						presence: event.presence
					} : u)
				});
				return;
			case "status":
				set({
					...state,
					connected: event.connected
				});
				return;
		}
	};
	let disconnect = null;
	const deliver = (message) => {
		adapter.send({
			...message,
			pending: void 0
		}).then(() => patch(message.id, (m) => m.pending ? {
			...m,
			pending: void 0
		} : m), () => patch(message.id, (m) => ({
			...m,
			pending: "failed"
		})));
	};
	return {
		getState: () => state,
		subscribe(listener) {
			listeners.add(listener);
			disconnect ??= adapter.connect(onEvent);
			return () => {
				listeners.delete(listener);
				if (listeners.size === 0 && disconnect) {
					disconnect();
					disconnect = null;
					clearTimeout(expiryTimer);
				}
			};
		},
		send(draft) {
			const message = {
				id: newId(),
				channelId: draft.channelId,
				authorId: selfId,
				text: draft.text,
				createdAt: now(),
				parentId: draft.parentId,
				attachments: draft.attachments,
				pending: "sending"
			};
			upsert(message);
			lastTypingSent.delete(draft.channelId);
			adapter.typing(draft.channelId, selfId, false);
			deliver(message);
			return message;
		},
		retry(messageId) {
			const m = state.messages.find((x) => x.id === messageId);
			if (!m || m.pending !== "failed") return;
			const again = {
				...m,
				pending: "sending"
			};
			upsert(again);
			deliver(again);
		},
		edit(messageId, text) {
			patch(messageId, (m) => ({
				...m,
				text,
				editedAt: now()
			}));
			adapter.edit(messageId, text, selfId);
		},
		remove(messageId) {
			patch(messageId, (m) => ({
				...m,
				text: "",
				attachments: void 0,
				reactions: void 0,
				deletedAt: now()
			}));
			adapter.remove(messageId, selfId);
		},
		react(messageId, emoji) {
			patch(messageId, (m) => ({
				...m,
				reactions: toggleReaction(m.reactions, emoji, selfId)
			}));
			adapter.react(messageId, emoji, selfId);
		},
		setTyping(channelId, typing) {
			const last = lastTypingSent.get(channelId);
			if (typing) {
				if (last !== void 0 && now() - last < 3e3) return;
				lastTypingSent.set(channelId, now());
			} else {
				if (last === void 0) return;
				lastTypingSent.delete(channelId);
			}
			adapter.typing(channelId, selfId, typing);
		},
		markRead(channelId) {
			const latest = state.messages.filter((m) => m.channelId === channelId && m.parentId === void 0).reduce((a, m) => !a || m.createdAt > a.createdAt ? m : a, void 0);
			if (!latest) return;
			if (state.reads.find((r) => r.channelId === channelId && r.userId === selfId)?.messageId === latest.id) return;
			const read = {
				userId: selfId,
				channelId,
				messageId: latest.id,
				at: now()
			};
			onEvent({
				type: "read",
				read
			});
			adapter.markRead(read);
		},
		user: (id) => state.users.find((u) => u.id === id),
		destroy() {
			clearTimeout(expiryTimer);
			disconnect?.();
			disconnect = null;
			listeners.clear();
		}
	};
}
//#endregion
export { TYPING_THROTTLE_MS, TYPING_TTL_MS, createChatStore };
