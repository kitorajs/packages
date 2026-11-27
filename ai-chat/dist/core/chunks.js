//#region src/core/chunks.ts
/** Replaces the last part when `match` accepts it, else appends `fresh`. */
function extendLast(parts, match, fresh) {
	const last = parts[parts.length - 1];
	const merged = last === void 0 ? void 0 : match(last);
	return merged === void 0 ? [...parts, fresh] : [...parts.slice(0, -1), merged];
}
/** Applies `update` to the tool call with `id`; unknown ids are ignored (a late chunk after Stop). */
function patchTool(parts, id, update) {
	return parts.map((part) => part.type === "tool-call" && part.id === id ? update(part) : part);
}
/** Text after reasoning closes the open reasoning part, so the fold shows "Thought for…" even without a `reasoning-end`. */
function closeReasoning(parts) {
	const last = parts[parts.length - 1];
	return last?.type === "reasoning" && !last.done ? [...parts.slice(0, -1), {
		...last,
		done: true
	}] : parts;
}
/** One stream step; `now` stamps tool start and end times. */
function applyChunk(message, chunk, now = Date.now()) {
	const parts = message.parts;
	switch (chunk.type) {
		case "text-delta": return {
			...message,
			parts: extendLast(closeReasoning(parts), (p) => p.type === "text" ? {
				...p,
				text: p.text + chunk.delta
			} : void 0, {
				type: "text",
				text: chunk.delta
			})
		};
		case "reasoning-delta": return {
			...message,
			parts: extendLast(parts, (p) => p.type === "reasoning" && !p.done ? {
				...p,
				text: p.text + chunk.delta
			} : void 0, {
				type: "reasoning",
				text: chunk.delta,
				done: false
			})
		};
		case "reasoning-end": return {
			...message,
			parts: parts.map((p) => p.type === "reasoning" && !p.done ? {
				...p,
				done: true,
				durationMs: chunk.durationMs
			} : p)
		};
		case "tool-call": {
			const status = chunk.status ?? "running";
			const part = {
				type: "tool-call",
				id: chunk.id,
				name: chunk.name,
				args: chunk.args,
				status,
				...status === "running" ? { startedAt: now } : {}
			};
			return {
				...message,
				parts: [...closeReasoning(parts), part]
			};
		}
		case "tool-running": return {
			...message,
			parts: patchTool(parts, chunk.id, (p) => ({
				...p,
				status: "running",
				startedAt: now
			}))
		};
		case "tool-result": return {
			...message,
			parts: patchTool(parts, chunk.id, (p) => ({
				...p,
				status: "result",
				result: chunk.result,
				endedAt: now
			}))
		};
		case "tool-error": return {
			...message,
			parts: patchTool(parts, chunk.id, (p) => ({
				...p,
				status: "error",
				error: chunk.error,
				endedAt: now
			}))
		};
		case "sources": return {
			...message,
			parts: [...parts, {
				type: "sources",
				sources: chunk.sources
			}]
		};
		case "artifact": return {
			...message,
			parts: [...parts, {
				type: "artifact",
				artifact: chunk.artifact
			}]
		};
		case "error": return {
			...message,
			status: "error",
			error: chunk.message
		};
	}
}
/**
* Settles a message whose stream ended: open reasoning closes, tool calls still
* pending or running become errors with `reason` (so no card spins forever after Stop).
*/
function finalizeMessage(message, status, reason) {
	const parts = closeReasoning(message.parts).map((p) => p.type === "tool-call" && (p.status === "pending" || p.status === "running") ? {
		...p,
		status: "error",
		error: reason
	} : p);
	return {
		...message,
		parts,
		status: message.status === "error" ? "error" : status
	};
}
/** The message's plain text (its text parts joined), what Copy puts on the clipboard. */
function messageText(message) {
	return message.parts.flatMap((p) => p.type === "text" ? [p.text] : []).join("\n\n").trim();
}
//#endregion
export { applyChunk, finalizeMessage, messageText };
