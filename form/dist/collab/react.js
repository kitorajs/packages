"use client";
import { bindYjs } from "./binding.js";
import { createYProvider } from "./provider.js";
import { bindPresence, readPeers } from "./presence.js";
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { jsx } from "react/jsx-runtime";
import * as Y from "yjs";
import { PRESENCE_STATUSES } from "@kitora/collab/core";
//#region src/collab/react.tsx
/** Attribute that marks one collaborative form's DOM subtree (focus rings and the caret keeper look inside it). */
const COLLAB_SCOPE_ATTR = "data-collab-scope";
/** Field paths a ring can be drawn for: the same characters field names use. Anything else from a peer is ignored. */
const RING_PATH = /^[\w.-]+$/;
/**
* Where an index lands after a Yjs text delta. Inserts BEFORE it push it right,
* deletes before it pull it left. An insert exactly AT the index does not move
* it: two people typing at the same spot each keep their own run contiguous
* (yours stays left of theirs) instead of interleaving letter by letter.
*/
function transformIndex(index, delta) {
	let pos = 0;
	let shift = 0;
	for (const op of delta) {
		if (pos >= index) break;
		if (op.retain !== void 0) pos += op.retain;
		else if (op.delete !== void 0) {
			shift -= Math.min(op.delete, index - pos);
			pos += op.delete;
		} else if (op.insert !== void 0) shift += typeof op.insert === "string" ? op.insert.length : 1;
	}
	return Math.max(0, index + shift);
}
/**
* Keep the caret of the focused input in `scope` where the person put it when
* a remote text change lands in that field: the store re-renders the input
* with the merged value (which would move the caret to the end), then the
* selection is restored, shifted by the remote delta, on the next frame.
*/
function caretKeeper(scope) {
	return (path, delta) => {
		if (typeof document === "undefined") return;
		const el = document.activeElement;
		if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) || el.name !== path) return;
		if (el.closest(`[data-collab-scope="${scope}"]`) === null) return;
		const { selectionStart, selectionEnd } = el;
		if (selectionStart === null || selectionEnd === null) return;
		const start = transformIndex(selectionStart, delta);
		const end = transformIndex(selectionEnd, delta);
		requestAnimationFrame(() => {
			if (document.activeElement === el) el.setSelectionRange(start, end);
		});
	};
}
/** Subscribe to the room's presence. Empty without an awareness (not connected yet). */
function usePeers(awareness) {
	const [store] = useState(() => peerStore());
	return useSyncExternalStore((cb) => store.subscribe(awareness, cb), () => store.get(awareness), () => NO_PEERS);
}
const NO_PEERS = [];
/** A cached snapshot per awareness, recomputed on its `change` event (useSyncExternalStore needs a stable reference). */
function peerStore() {
	let cached = null;
	return {
		get(awareness) {
			if (!awareness) return NO_PEERS;
			if (cached?.awareness !== awareness) cached = {
				awareness,
				peers: readPeers(awareness)
			};
			return cached.peers;
		},
		subscribe(awareness, cb) {
			if (!awareness) return () => {};
			const onChange = () => {
				cached = {
					awareness,
					peers: readPeers(awareness)
				};
				cb();
			};
			awareness.on("change", onChange);
			return () => awareness.off("change", onChange);
		}
	};
}
/**
* Join `opts.room` with `form`: a Y.Doc, the BroadcastChannel provider (or
* `opts.transport`), the store binding and presence, all torn down on unmount.
*/
function useYjsForm(form, opts) {
	const scope = useId();
	const [text] = useState(() => opts.text);
	const [transport] = useState(() => opts.transport);
	const [session, setSession] = useState(null);
	const { room } = opts;
	const { name, color } = opts.user;
	useEffect(() => {
		const doc = new Y.Doc();
		const provider = createYProvider(doc, transport ? { transport: transport() ?? void 0 } : { room });
		const unbindPresence = bindPresence(form, provider.awareness, {
			name,
			color
		});
		const binding = bindYjs(form, {
			doc,
			text,
			whenSynced: provider.whenSynced,
			onRemoteText: caretKeeper(scope)
		});
		setSession({
			doc,
			provider,
			binding
		});
		return () => {
			binding.destroy();
			unbindPresence();
			provider.destroy();
			doc.destroy();
			setSession(null);
		};
	}, [
		form,
		room,
		name,
		color,
		scope,
		text,
		transport
	]);
	return {
		session,
		peers: usePeers(session?.provider.awareness ?? null),
		scope,
		scopeProps: { [COLLAB_SCOPE_ATTR]: scope }
	};
}
/**
* The form's peers in `@kitora/collab`'s `Peer` shape, so collab's presence views
* (`PresenceAvatars`, `PresenceAvatar`, …) draw them: the one avatar stack in the kits.
* A form peer publishes no activity, so every peer is `active`; the focused field rides
* in `custom` (`{ focus, focusLabel }`) for a host that shows where each person is.
*/
function toCollabPeers(peers, labels) {
	return peers.map((p) => ({
		clientId: String(p.clientId),
		self: p.self,
		user: {
			id: String(p.clientId),
			name: p.user.name,
			color: p.user.color
		},
		status: PRESENCE_STATUSES.active,
		lastActive: 0,
		cursor: null,
		selection: null,
		viewport: null,
		custom: {
			focus: p.focus,
			focusLabel: p.focus === null ? null : labels?.[p.focus] ?? p.focus
		}
	}));
}
/**
* A coloured ring on every field another person has focused, inside `scope`.
* Rendered as a scoped stylesheet keyed by the input's `name`, so no field
* component needs to know about collaboration. Colours and paths come from
* peers and are validated (hex only, field-name characters only).
*/
function PresenceRings({ peers, scope }) {
	const rules = peers.filter((p) => !p.self && p.focus !== null && RING_PATH.test(p.focus)).map((p) => `[${COLLAB_SCOPE_ATTR}="${scope}"] [name="${p.focus}"]{outline:2px solid ${p.user.color};outline-offset:1px}`);
	if (rules.length === 0) return null;
	return /* @__PURE__ */ jsx("style", { children: rules.join("\n") });
}
//#endregion
export { COLLAB_SCOPE_ATTR, PresenceRings, caretKeeper, toCollabPeers, transformIndex, usePeers, useYjsForm };
