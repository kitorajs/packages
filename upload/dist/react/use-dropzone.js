"use client";
import { validateBatch } from "../core/validate.js";
import { dragVerdict, filesFromClipboard, filesFromEntries, isTextEntryTarget } from "../dom/data-transfer.js";
import { useControllableState } from "./use-controllable.js";
import { pickRules, useFilePicker } from "./use-file-picker.js";
import { useCallback, useEffect, useId, useRef } from "react";
import { useDndSelector, useDomDnd, useDroppableRef } from "@kitora/dnd";
import { attachNativeBridge, hasDirectoryEntry, nativeDragOf } from "@kitora/dnd/html5";
//#region src/react/use-dropzone.ts
const NO_REJECTIONS = [];
/** Headless dropzone. Spread `getRootProps()` on the zone and render `<input {...getInputProps()} />` inside it. */
function useDropzone(options) {
	const { multiple = true, disabled = false, paste = "zone" } = options;
	const [rejections, setRejections] = useControllableState({
		value: options.rejections,
		defaultValue: NO_REJECTIONS,
		onChange: options.onRejectionsChange
	});
	const latest = useRef(options);
	latest.current = options;
	const report = useCallback((accepted, rejected) => {
		setRejections(rejected);
		latest.current.onDrop?.(accepted, rejected);
	}, [setRejections]);
	const picker = useFilePicker({
		accept: options.accept,
		maxSize: options.maxSize,
		minSize: options.minSize,
		maxFiles: options.maxFiles,
		held: options.held,
		multiple,
		disabled,
		onSelect: report
	});
	const { open, inputRef } = picker;
	const handle = useCallback((files) => {
		const o = latest.current;
		const { accepted, rejected } = validateBatch(files, pickRules({
			...o,
			multiple
		}), o.held ?? 0);
		report(accepted, rejected);
	}, [multiple, report]);
	const zoneId = useId();
	const dnd = useDomDnd({
		sensors: [],
		onMove(_op, source) {
			const payload = nativeDragOf(source)?.payload();
			if (!payload) return;
			if (latest.current.folders !== false && hasDirectoryEntry(payload.entries)) filesFromEntries(payload.entries).then(handle);
			else if (payload.files.length > 0) handle(payload.files);
		}
	});
	useEffect(() => {
		if (!dnd) return void 0;
		const bridge = attachNativeBridge(dnd, {
			data: (d) => d,
			kinds: ["files"],
			indicator: false
		});
		return () => bridge.destroy();
	}, [dnd]);
	const rootRef = useDroppableRef(dnd, {
		id: zoneId,
		kind: "container",
		disabled,
		accept: (source) => nativeDragOf(source) !== null
	});
	const drag = useDndSelector(dnd, (state) => {
		const native = state.source ? nativeDragOf(state.source) : null;
		if (!native || state.over?.id !== zoneId) return "idle";
		return dragVerdict(native.info().items, latest.current.accept, multiple);
	});
	useEffect(() => {
		if (paste !== "document" || disabled) return;
		const onPaste = (event) => {
			if (isTextEntryTarget(event.target)) return;
			const files = event.clipboardData ? filesFromClipboard(event.clipboardData) : [];
			if (files.length === 0) return;
			event.preventDefault();
			handle(files);
		};
		document.addEventListener("paste", onPaste);
		return () => document.removeEventListener("paste", onPaste);
	}, [
		paste,
		disabled,
		handle
	]);
	const getRootProps = () => ({
		ref: rootRef,
		role: "button",
		tabIndex: disabled ? -1 : 0,
		"aria-disabled": disabled || void 0,
		onClick: (event) => {
			if (event.target instanceof Element && event.target.closest("button, a, input") && event.target !== event.currentTarget) return;
			open();
		},
		onKeyDown: (event) => {
			if (event.target !== event.currentTarget) return;
			if (event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				open();
			}
		},
		onPaste: (event) => {
			if (paste !== "zone" || disabled) return;
			const files = filesFromClipboard(event.clipboardData);
			if (files.length === 0) return;
			event.preventDefault();
			handle(files);
		}
	});
	const getInputProps = () => picker.getInputProps();
	return {
		drag,
		rejections,
		clearRejections: () => setRejections(NO_REJECTIONS),
		open,
		inputRef,
		rootRef,
		getRootProps,
		getInputProps
	};
}
//#endregion
export { useDropzone };
