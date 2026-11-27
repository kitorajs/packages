import { activePath, appendMessage, emptyThread, pathTo, selectBranch, stepBranch, updateMessage } from "./thread.js";
import { applyChunk, finalizeMessage } from "./chunks.js";
//#region src/core/store.ts
/** What an error part says when a run ended before a tool reported back. */
const STOPPED_TOOL_REASON = "Stopped before the tool finished";
const randomId = () => typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
/** The framework-free chat controller: owns a thread, runs the adapter and folds its stream into the reply; send, stop, regenerate, edit, branch and feedback go through it. */
var ChatStore = class {
	state;
	listeners = /* @__PURE__ */ new Set();
	controller = null;
	options;
	id;
	now;
	constructor(options) {
		this.options = options;
		this.id = options.generateId ?? randomId;
		this.now = options.now ?? Date.now;
		this.state = {
			thread: options.thread ?? emptyThread(),
			status: "idle",
			streamingId: null,
			error: null
		};
	}
	subscribe = (listener) => {
		this.listeners.add(listener);
		return () => this.listeners.delete(listener);
	};
	getSnapshot = () => this.state;
	set(next) {
		this.state = {
			...this.state,
			...next
		};
		for (const l of this.listeners) l();
	}
	/** The visible conversation. */
	messages() {
		return activePath(this.state.thread);
	}
	/** Replaces the whole thread (switching conversations); stops any running reply first. */
	load(thread) {
		this.stop();
		this.set({
			thread,
			status: "idle",
			streamingId: null,
			error: null
		});
	}
	/** Appends a user message after the visible leaf and streams the reply. */
	send(input) {
		const leaf = this.messages().at(-1);
		return this.sendUnder(leaf?.id ?? null, input);
	}
	sendUnder(parentId, input) {
		if (this.state.status === "streaming") this.stop();
		const user = {
			id: this.id(),
			role: "user",
			parentId,
			parts: input.text ? [{
				type: "text",
				text: input.text
			}] : [],
			...input.attachments && input.attachments.length > 0 ? { attachments: input.attachments } : {},
			createdAt: this.now(),
			status: "complete"
		};
		this.set({
			thread: appendMessage(this.state.thread, user),
			error: null
		});
		return this.run(user.id);
	}
	/** Edit-and-resend: a new user message beside `userId` (same parent) with `text`, then a fresh reply. The old branch stays reachable. */
	edit(userId, text) {
		const original = this.state.thread.messages[userId];
		if (!original || original.role !== "user") return Promise.resolve();
		return this.sendUnder(original.parentId, {
			text,
			...original.attachments ? { attachments: original.attachments } : {}
		});
	}
	/** A new answer beside `assistantId`, generated from the same history. */
	regenerate(assistantId) {
		const original = this.state.thread.messages[assistantId];
		if (!original || original.role !== "assistant" || original.parentId === null) return Promise.resolve();
		if (this.state.status === "streaming") this.stop();
		return this.run(original.parentId);
	}
	/** Aborts the running reply; what streamed so far stays, marked `stopped`. */
	stop() {
		this.controller?.abort();
		this.controller = null;
	}
	selectBranch(id) {
		this.set({ thread: selectBranch(this.state.thread, id) });
	}
	stepBranch(id, delta) {
		this.set({ thread: stepBranch(this.state.thread, id, delta) });
	}
	/** Sets or clears (`null`) a thumbs rating; the same value twice clears it. */
	setFeedback(id, feedback) {
		this.set({ thread: updateMessage(this.state.thread, id, (m) => {
			const { feedback: current, ...rest } = m;
			return feedback === null || current === feedback ? rest : {
				...rest,
				feedback
			};
		}) });
	}
	/** Streams an assistant reply as a child of `parentId`, whose path is the request's history. */
	async run(parentId) {
		const controller = new AbortController();
		this.controller = controller;
		const history = pathTo(this.state.thread, parentId);
		const reply = {
			id: this.id(),
			role: "assistant",
			parentId,
			parts: [],
			createdAt: this.now(),
			status: "streaming"
		};
		this.set({
			thread: appendMessage(this.state.thread, reply),
			status: "streaming",
			streamingId: reply.id,
			error: null
		});
		const patch = (fn) => this.set({ thread: updateMessage(this.state.thread, reply.id, fn) });
		let outcome = "complete";
		let failure = null;
		try {
			const request = {
				messages: history,
				...this.options.conversationId ? { conversationId: this.options.conversationId } : {}
			};
			for await (const chunk of this.options.adapter.stream(request, controller.signal)) {
				if (controller.signal.aborted) break;
				patch((m) => applyChunk(m, chunk, this.now()));
				if (chunk.type === "error") {
					outcome = "error";
					failure = chunk.message;
					break;
				}
			}
			if (controller.signal.aborted && outcome === "complete") outcome = "stopped";
		} catch (err) {
			if (controller.signal.aborted) outcome = "stopped";
			else {
				outcome = "error";
				failure = err instanceof Error ? err.message : String(err);
				const message = failure;
				patch((m) => ({
					...m,
					status: "error",
					error: message
				}));
			}
		}
		patch((m) => finalizeMessage(m, outcome, STOPPED_TOOL_REASON));
		if (this.controller === controller || this.controller === null) {
			this.controller = null;
			this.set({
				status: outcome === "error" ? "error" : "idle",
				streamingId: null,
				error: failure
			});
		}
		const settled = this.state.thread.messages[reply.id];
		if (settled) this.options.onFinish?.(settled, this.state.thread);
	}
};
//#endregion
export { ChatStore, STOPPED_TOOL_REASON };
