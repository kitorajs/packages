"use client";
import { dismissedResult, resolvedResult } from "../core/result.js";
import { EntryContext, useProviderValue } from "./context.js";
import { useOverlay } from "./controller.js";
import { rethrowAsync } from "./errors.js";
import { activeElementTarget, elementTarget } from "./focus.js";
import "./surface.js";
import { EntryView } from "./provider.js";
import { renderSlot } from "./slot.js";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/overlay.tsx
const CompoundContext = /* @__PURE__ */ createContext(null);
const NO_HANDLE_STATE = {
	open: false,
	payload: null,
	opener: null
};
const noSubscribe = () => () => {};
const noHandleState = () => NO_HANDLE_STATE;
function isActiveStatus(status) {
	return status === "opening" || status === "open";
}
/**
* Opens an entry and reports its outcome SYNCHRONOUSLY, the moment the stack
* marks it closing (not a microtask later), so an open state flipped by the
* report can never swallow a reopen in the same tick. The result promise is the
* fallback for an entry that vanished in one step (settled with an ancestor).
*/
function ownEntry(stack, spec, report) {
	const raw = stack.open(spec);
	let resolved = null;
	let done = false;
	const finish = (result) => {
		if (done) return;
		done = true;
		off();
		report(result);
	};
	const off = stack.subscribe(() => {
		const entry = stack.get(raw.id);
		if (!entry || isActiveStatus(entry.status) || !entry.closeReason) return;
		if (entry.closeReason !== "resolved") finish(dismissedResult(entry.closeReason));
		else if (resolved) finish(resolvedResult(resolved.value));
	});
	raw.result.then(finish);
	return {
		ticket: {
			...raw,
			resolve: (value) => {
				resolved = { value };
				return raw.resolve(value);
			}
		},
		disown: () => {
			done = true;
			off();
		}
	};
}
function OverlayRoot(props) {
	const { runtime } = useProviderValue();
	const { stack } = runtime;
	const parent = useContext(EntryContext);
	const handle = props.handle;
	const handleState = useSyncExternalStore(handle ? handle.subscribe : noSubscribe, handle ? handle.getSnapshot : noHandleState, handle ? handle.getSnapshot : noHandleState);
	const [localOpen, setLocalOpen] = useState(props.handle === void 0 ? props.defaultOpen ?? false : false);
	const desired = props.open ?? (handle ? handleState.open : localOpen);
	const latest = useRef(props);
	const parentId = parent?.id ?? null;
	const latestParent = useRef(parentId);
	useEffect(() => {
		latest.current = props;
		latestParent.current = parentId;
	});
	const [current, setCurrent] = useState(null);
	const ownedRef = useRef(null);
	const clickedOpener = useRef(null);
	const trigger = useRef(null);
	const report = useCallback((result) => {
		const p = latest.current;
		const reason = result.status === "resolved" ? "resolved" : result.reason;
		if (p.handle) p.handle.close();
		else if (p.open === void 0) setLocalOpen(false);
		p.onOpenChange?.(false, reason);
		p.onResult?.(result);
	}, []);
	useEffect(() => () => {
		const own = ownedRef.current;
		ownedRef.current = null;
		if (!own) return;
		own.disown();
		stack.settle(own.ticket.id);
	}, [stack]);
	useEffect(() => {
		const own = ownedRef.current;
		const active = own !== null && isActiveStatus(stack.get(own.ticket.id)?.status);
		if (desired && !active) {
			if (own) stack.settle(own.ticket.id);
			const p = latest.current;
			const openerEl = clickedOpener.current ?? (p.handle ? p.handle.getSnapshot().opener : null) ?? trigger.current;
			clickedOpener.current = null;
			const next = ownEntry(stack, {
				kind: p.kind ?? "dialog",
				modal: p.modal,
				dismiss: p.dismiss,
				name: p.name ?? null,
				driver: p.driver ?? "jsx",
				parentId: latestParent.current,
				opener: openerEl ? elementTarget(openerEl) : activeElementTarget()
			}, report);
			ownedRef.current = next;
			setCurrent(next.ticket);
		} else if (!desired && active && own) own.ticket.close("programmatic").then((closed) => {
			if (!closed && ownedRef.current === own) latest.current.onOpenChange?.(true, null);
		}).catch(rethrowAsync);
	}, [
		desired,
		stack,
		report
	]);
	const onSettled = useCallback((id) => {
		if (ownedRef.current?.ticket.id === id) ownedRef.current = null;
		setCurrent((c) => c?.id === id ? null : c);
	}, []);
	const requestOpen = useCallback((opener) => {
		const p = latest.current;
		clickedOpener.current = opener;
		if (p.open !== void 0) {
			p.onOpenChange?.(true, null);
			return;
		}
		if (p.handle) {
			const last = p.handle.getSnapshot().payload;
			if (!last) throw new Error("overlay: a handle-bound <Overlay> opens from <Overlay.Trigger handle payload>, not a payload-less trigger");
			p.handle.open(last.value, opener);
			return;
		}
		setLocalOpen(true);
		p.onOpenChange?.(true, null);
	}, []);
	const registerTrigger = useCallback((el) => {
		trigger.current = el;
	}, []);
	const surface = props.surface ?? "center";
	const value = useMemo(() => ({
		open: desired,
		current,
		surface,
		requestOpen,
		registerTrigger,
		onSettled
	}), [
		desired,
		current,
		surface,
		requestOpen,
		registerTrigger,
		onSettled
	]);
	let body;
	if (props.handle) {
		const { children } = props;
		const payload = handleState.payload;
		body = typeof children === "function" ? payload ? /* @__PURE__ */ jsx(OverlayContent, { children: children(payload.value) }) : null : children;
	} else body = props.children;
	return /* @__PURE__ */ jsx(CompoundContext, {
		value,
		children: body
	});
}
function useCompound(part) {
	const value = useContext(CompoundContext);
	if (!value) throw new Error(`overlay: <${part}> must be rendered inside <Overlay>`);
	return value;
}
/** The entry's content, drawn through the provider's renderer while the entry exists (including its exit animation). */
function OverlayContent({ children }) {
	const compound = useCompound("Overlay.Content");
	const { current, onSettled } = compound;
	const id = current?.id ?? null;
	const settled = useCallback(() => {
		if (id) onSettled(id);
	}, [id, onSettled]);
	if (!current) return null;
	return /* @__PURE__ */ jsx(EntryView, {
		id: current.id,
		ticket: current,
		surface: compound.surface,
		onSettled: settled,
		children
	});
}
/** Opens the overlay and registers itself as the opener focus returns to. */
function OverlayTrigger(props) {
	const compound = useContext(CompoundContext);
	if (!props.handle && !compound) throw new Error("overlay: <Overlay.Trigger> needs an enclosing <Overlay> or a `handle`");
	const onClick = (event) => {
		if (props.handle) props.handle.open(props.payload, event.currentTarget);
		else compound?.requestOpen(event.currentTarget);
	};
	const local = !props.handle && compound;
	return renderSlot(props.render, {
		onClick,
		ref: local ? compound.registerTrigger : void 0,
		children: props.children,
		attrs: {
			"data-overlay-trigger": "",
			"aria-haspopup": "dialog",
			"aria-expanded": local ? compound.open : void 0
		}
	});
}
/** Closes the enclosing overlay with `close-button` (guards and busy apply). */
function OverlayClose({ render, children }) {
	const ctl = useOverlay();
	const { messages } = useProviderValue();
	return renderSlot(render, {
		onClick: () => {
			ctl.close("close-button").catch(rethrowAsync);
		},
		children: children ?? messages.close,
		attrs: {
			"data-overlay-close": "",
			"aria-disabled": ctl.busy || void 0
		}
	});
}
/** `<Overlay>` with its parts: `Overlay.Trigger`, `Overlay.Content`, `Overlay.Close`. */
const Overlay = /* @__PURE__ */ Object.assign(OverlayRoot, {
	Trigger: OverlayTrigger,
	Content: OverlayContent,
	Close: OverlayClose
});
//#endregion
export { Overlay };
