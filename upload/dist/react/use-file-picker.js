"use client";
import { validateBatch } from "../core/validate.js";
import { useCallback, useRef } from "react";
//#region src/react/use-file-picker.ts
/** The rules a pick or a drop is checked against (`multiple: false` caps `maxFiles` at one). */
function pickRules(options) {
	return {
		accept: options.accept,
		maxSize: options.maxSize,
		minSize: options.minSize,
		maxFiles: options.multiple === false ? 1 : options.maxFiles
	};
}
/** Writes `files` into a file input (where `DataTransfer` exists), so a form posts exactly them. */
function setInputFiles(input, files) {
	if (typeof DataTransfer === "undefined") return;
	const transfer = new DataTransfer();
	for (const file of files) transfer.items.add(file);
	input.files = transfer.files;
}
/** Headless file picker. Render `<input {...getInputProps()} ref={inputRef} />` and call `open()` from a button. */
function useFilePicker(options) {
	const { multiple = true, disabled = false, directory = false, capture, keep = false, name } = options;
	const inputRef = useRef(null);
	const latest = useRef(options);
	latest.current = options;
	const open = useCallback(() => {
		if (!disabled) inputRef.current?.click();
	}, [disabled]);
	const getInputProps = () => ({
		type: "file",
		hidden: true,
		tabIndex: -1,
		"aria-hidden": true,
		name: keep ? name : void 0,
		accept: options.accept,
		multiple: multiple || directory,
		capture,
		webkitdirectory: directory ? "" : void 0,
		disabled,
		onChange: (event) => {
			const input = event.currentTarget;
			const files = input.files ? [...input.files] : [];
			const o = latest.current;
			const { accepted, rejected } = validateBatch(files, pickRules({
				...o,
				multiple
			}), o.held ?? 0);
			if (keep) setInputFiles(input, accepted);
			else input.value = "";
			if (files.length > 0) o.onSelect?.(accepted, rejected);
		}
	});
	return {
		open,
		inputRef,
		getInputProps
	};
}
//#endregion
export { pickRules, useFilePicker };
