import { toggleReaction } from "./reactions.js";
//#region src/core/fake-adapter.ts
/** How long a simulated person "types" before their message lands. */
const FAKE_TYPING_MS = 1600;
const DEFAULT_REPLIES = [
	"Sounds good {name} 👍",
	"On it.",
	"Can you share the link?",
	"Nice, *ship it*",
	"Let me check and get back to you",
	"+1 to that",
	"Agreed — let's sync after standup"
];
/** Creates an in-memory `ChatAdapter` with latency, simulated typing, replies and read receipts, for demos and tests. */
function createFakeAdapter(options) {
	const latency = options.latencyMs ?? 250;
	const replies = options.replies ?? DEFAULT_REPLIES;
	let messages = [...options.messages ?? []];
	let reads = [...options.reads ?? []];
	let failing = false;
	let listener = null;
	const timers = /* @__PURE__ */ new Set();
	let seq = 0;
	const later = (ms, fn) => {
		const t = setTimeout(() => {
			timers.delete(t);
			fn();
		}, ms);
		timers.add(t);
	};
	const emit = (e) => listener?.(e);
	const put = (m) => {
		const i = messages.findIndex((x) => x.id === m.id);
		messages = i === -1 ? [...messages, m] : messages.map((x, j) => j === i ? m : x);
		emit({
			type: "message",
			message: m
		});
	};
	const others = (channelId) => {
		const ch = options.channels.find((c) => c.id === channelId);
		return (ch?.memberIds.length ? ch.memberIds : options.users.map((u) => u.id)).filter((id) => id !== options.selfId);
	};
	const pick = (list) => list[Math.floor(Math.random() * list.length)];
	const rtt = (fn) => new Promise((resolve) => later(latency, () => resolve(fn())));
	const incoming = (channelId, text, userId, parentId) => {
		const from = userId ?? pick(others(channelId));
		if (!from) return;
		emit({
			type: "typing",
			channelId,
			userId: from,
			typing: true
		});
		later(FAKE_TYPING_MS, () => {
			const name = options.users.find((u) => u.id === options.selfId)?.name.split(" ")[0] ?? "";
			const body = text ?? (pick(replies) ?? "👋").replace("{name}", name);
			put({
				id: `fake_${Date.now().toString(36)}_${seq++}`,
				channelId,
				authorId: from,
				text: body,
				createdAt: Date.now(),
				parentId
			});
		});
	};
	return {
		connect(l) {
			listener = l;
			later(0, () => emit({
				type: "snapshot",
				users: options.users,
				channels: options.channels,
				messages,
				reads
			}));
			return () => {
				listener = null;
				for (const t of timers) clearTimeout(t);
				timers.clear();
			};
		},
		send(message) {
			return new Promise((resolve, reject) => {
				later(latency, () => {
					if (failing || Math.random() < (options.failRate ?? 0)) {
						reject(/* @__PURE__ */ new Error("Network error (simulated)"));
						return;
					}
					put({
						...message,
						pending: void 0
					});
					resolve();
					const reader = pick(others(message.channelId));
					if (reader && message.parentId === void 0) later(900, () => {
						const read = {
							userId: reader,
							channelId: message.channelId,
							messageId: message.id,
							at: Date.now()
						};
						reads = [...reads.filter((r) => !(r.userId === reader && r.channelId === message.channelId)), read];
						emit({
							type: "read",
							read
						});
					});
					if (options.autoReply) later(700, () => incoming(message.channelId, void 0, reader, message.parentId));
				});
			});
		},
		edit: (id, text) => rtt(() => {
			const m = messages.find((x) => x.id === id);
			if (m) put({
				...m,
				text,
				editedAt: Date.now()
			});
		}),
		remove: (id) => rtt(() => {
			const m = messages.find((x) => x.id === id);
			if (m) put({
				...m,
				text: "",
				attachments: void 0,
				reactions: void 0,
				deletedAt: Date.now()
			});
		}),
		react: (id, emoji, userId) => rtt(() => {
			const m = messages.find((x) => x.id === id);
			if (m) put({
				...m,
				reactions: toggleReaction(m.reactions, emoji, userId)
			});
		}),
		typing(channelId, userId, typing) {
			later(latency, () => emit({
				type: "typing",
				channelId,
				userId,
				typing
			}));
		},
		markRead(read) {
			reads = [...reads.filter((r) => !(r.userId === read.userId && r.channelId === read.channelId)), read];
		},
		simulateIncoming: (channelId, text, userId) => incoming(channelId, text, userId),
		setFailing(f) {
			failing = f;
		}
	};
}
//#endregion
export { FAKE_TYPING_MS, createFakeAdapter };
