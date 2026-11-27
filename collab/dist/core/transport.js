//#region src/core/transport.ts
/** Create an in-memory room (see {@link MemoryHub}). */
function createMemoryHub(opts = {}) {
	let latency = opts.latencyMs ?? 0;
	const members = /* @__PURE__ */ new Set();
	return {
		connect() {
			const member = { handlers: /* @__PURE__ */ new Set() };
			members.add(member);
			let open = true;
			return {
				send(data) {
					if (!open) return;
					for (const other of members) {
						if (other === member) continue;
						const deliver = () => {
							if (members.has(other)) for (const h of other.handlers) h(data);
						};
						if (latency > 0) setTimeout(deliver, latency);
						else deliver();
					}
				},
				subscribe(handler) {
					member.handlers.add(handler);
					return () => member.handlers.delete(handler);
				},
				close() {
					open = false;
					members.delete(member);
					member.handlers.clear();
				}
			};
		},
		setLatency(ms) {
			latency = Math.max(0, ms);
		},
		get size() {
			return members.size;
		}
	};
}
let idCounter = 0;
/** A per-client id (`crypto.randomUUID` where available, else a counter + time + random). */
function newClientId() {
	idCounter++;
	return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `c-${Date.now().toString(36)}-${idCounter}-${Math.random().toString(36).slice(2)}`;
}
//#endregion
export { createMemoryHub, newClientId };
