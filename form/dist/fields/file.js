"use client";
import { useFormStore } from "../react/context.js";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell } from "./field-shell.js";
import { fieldOptions } from "./field-options.js";
import { useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { TruncatedText } from "@kitora/ui/truncate";
import { RotateCw, X } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { describeAccept } from "@kitora/upload/core";
import { useUploadFormatters } from "@kitora/upload/react";
import { Dropzone } from "@kitora/upload/ui";
//#region src/fields/file.tsx
/** How picked files leave the form (H29); see the file header. Canonical list. */
const UPLOAD_STRATEGIES = ["upload-first", "multipart"];
/**
* One refused file's reasons in the form's words, keyed by upload's error `code`; a code the
* catalog does not know yet keeps upload's own message rather than showing nothing.
*/
function rejectionReason(r, rules, msg, bytes) {
	return r.errors.map((e) => {
		switch (e.code) {
			case "file-invalid-type": return msg.t("file.reject.type", { accept: describeAccept(rules.accept) });
			case "file-too-large": return rules.maxSizeBytes === void 0 ? e.message : msg.t("file.reject.tooLarge", {
				size: bytes(r.file.size),
				max: bytes(rules.maxSizeBytes)
			});
			case "file-too-small": return r.file.size === 0 ? msg.t("file.reject.empty") : e.message;
			case "too-many-files": return msg.t("file.reject.tooMany", { n: 1 });
			default: return e.message;
		}
	}).join("; ");
}
/** The compact dropzone's rules line in the form's words: the accepted types, the size cap, "one file". */
function rulesHintText(rules, msg, bytes) {
	const parts = [];
	const accept = describeAccept(rules.accept);
	if (accept) parts.push(accept);
	if (rules.maxSizeBytes !== void 0) parts.push(msg.t("file.hint.maxSize", { size: bytes(rules.maxSizeBytes) }));
	if (rules.multiple === false) parts.push(msg.t("file.hint.single"));
	return parts.join(" · ");
}
/** upload's compact `Dropzone`, rebuilt from its public parts with the catalog's text (same layout as the preset). */
function FormDropzone({ rules, disabled, label, onFiles }) {
	const msg = useMessages();
	const format = useUploadFormatters();
	const hint = rulesHintText(rules, msg, format.bytes);
	return /* @__PURE__ */ jsxs(Dropzone.Root, {
		size: "compact",
		accept: rules.accept,
		multiple: rules.multiple,
		maxSize: rules.maxSizeBytes,
		disabled,
		onDrop: (accepted) => onFiles(accepted),
		children: [/* @__PURE__ */ jsxs(Dropzone.Area, {
			label: label ?? msg.t("file.dropLabel"),
			children: [
				/* @__PURE__ */ jsx(Dropzone.Icon, {}),
				/* @__PURE__ */ jsxs("span", {
					className: "shrink-0",
					children: [
						/* @__PURE__ */ jsx(Dropzone.Title, {
							accepting: msg.t("file.dropAccepting"),
							rejecting: msg.t("file.dropRejecting"),
							children: msg.t("file.drop")
						}),
						" ",
						/* @__PURE__ */ jsxs(Dropzone.Browse, { children: [
							msg.t("file.browseOr"),
							" ",
							/* @__PURE__ */ jsx("span", {
								className: "font-medium text-primary",
								children: msg.t("file.browse")
							})
						] })
					]
				}),
				hint ? /* @__PURE__ */ jsx(Dropzone.Hint, { children: hint }) : null
			]
		}), /* @__PURE__ */ jsx(Dropzone.Rejections, {
			renderReason: (r) => rejectionReason(r, rules, msg, format.bytes),
			title: (n) => msg.t("file.rejected", { n }),
			dismissLabel: msg.t("file.rejectedDismiss")
		})]
	});
}
const isFile = (v) => typeof File !== "undefined" && v instanceof File;
/** The field's stored list, whatever was there (a non-array reads as empty). */
function fileList(v) {
	return Array.isArray(v) ? v.filter((x) => isFile(x) || typeof x === "object" && x !== null && "name" in x) : [];
}
function fmtBytes(n) {
	if (n < 1024) return `${n} B`;
	if (n < 1048576) return `${(n / 1024).toFixed(0)} KB`;
	return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
/**
* File picker with a dropzone, bound to a list of files; `upload` and
* `uploadStrategy` decide whether files upload on select, post as multipart
* parts, or stay metadata only (see the file header).
*/
function FileField({ name, multiple = false, upload, uploadStrategy, accept, maxSizeBytes, ...rest }) {
	const msg = useMessages();
	const store = useFormStore();
	const f = useField(name, fieldOptions(rest, "file"));
	const files = fileList(f.value);
	const strategy = uploadStrategy ?? (upload ? "upload-first" : "metadata");
	const [pending, setPending] = useState([]);
	const current = () => fileList(store.getValue(f.name));
	const commit = (next) => f.setValue(next);
	const latestUpload = useRef(upload);
	latestUpload.current = upload;
	const meta = (file) => ({
		name: file.name,
		size: file.size,
		type: file.type
	});
	/** Upload one file (tracked, so submit waits), then append its record; a failure stays listed for Retry. */
	function start(file) {
		const run = latestUpload.current;
		if (!run) return;
		const entry = {
			file,
			abort: new AbortController()
		};
		setPending((p) => [...p.filter((x) => x.file !== file), entry]);
		const work = run(file, entry.abort.signal).then(({ url }) => {
			if (entry.abort.signal.aborted) return;
			setPending((p) => p.filter((x) => x !== entry));
			const others = current().filter((c) => !(c.name === file.name && !isFile(c)));
			commit(multiple ? [...others, {
				...meta(file),
				url
			}] : [{
				...meta(file),
				url
			}]);
		}, (e) => {
			if (entry.abort.signal.aborted) throw e;
			const error = e instanceof Error ? e.message : String(e);
			setPending((p) => p.map((x) => x === entry ? {
				...x,
				error
			} : x));
			throw new Error(msg.t("file.failed", { name: file.name }));
		});
		entry.release = store.track(f.name, work);
	}
	function retry(entry) {
		entry.release?.();
		start(entry.file);
	}
	function cancel(entry) {
		entry.abort.abort();
		entry.release?.();
		setPending((p) => p.filter((x) => x !== entry));
	}
	function onFiles(picked) {
		const list = multiple ? [...picked] : picked.slice(-1);
		if (list.length === 0) return;
		if (strategy === "multipart") return commit(multiple ? [...current(), ...list] : list);
		if (strategy === "metadata") return commit(multiple ? [...current(), ...list.map(meta)] : list.map(meta));
		const existing = current();
		const known = (file) => existing.some((c) => c.name === file.name) || pending.some((p) => p.file.name === file.name && !p.error);
		for (const file of list) if (!known(file)) start(file);
	}
	function removeAt(i) {
		commit(current().filter((_, idx) => idx !== i));
	}
	return /* @__PURE__ */ jsxs(FieldShell, {
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating || pending.some((p) => !p.error),
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		submitAs: {
			name: f.name,
			value: strategy === "multipart" ? files.map((x) => x.name) : files
		},
		children: [/* @__PURE__ */ jsx(FormDropzone, {
			rules: {
				accept,
				multiple,
				maxSizeBytes
			},
			disabled: rest.disabled || f.disabled,
			onFiles,
			label: typeof rest.label === "string" ? rest.label : void 0
		}), (files.length > 0 || pending.length > 0) && /* @__PURE__ */ jsxs("ul", {
			className: "mt-2 space-y-1 text-[13px]",
			children: [files.map((file, i) => /* @__PURE__ */ jsxs("li", {
				className: "flex items-center justify-between rounded border border-input px-2 py-1",
				children: [/* @__PURE__ */ jsxs(TruncatedText, {
					measure: "rest",
					children: [
						file.name,
						" ",
						/* @__PURE__ */ jsx("span", {
							className: "text-xs text-muted-foreground",
							children: fmtBytes(file.size)
						}),
						!isFile(file) && file.url ? /* @__PURE__ */ jsx("span", {
							className: "ms-1 text-xs text-green-700 dark:text-green-400",
							children: "✓"
						}) : null
					]
				}), /* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "ghost",
					size: "sm",
					"aria-label": msg.t("action.removeItem", { name: file.name }),
					onClick: () => removeAt(i),
					children: /* @__PURE__ */ jsx(X, { className: "size-3.5" })
				})]
			}, `${file.name}-${i}`)), pending.map((p) => /* @__PURE__ */ jsxs("li", {
				className: "flex items-center justify-between gap-2 px-2 py-1 text-xs text-muted-foreground",
				role: "status",
				children: [
					p.error ? /* @__PURE__ */ jsx("span", {
						className: "text-destructive",
						children: msg.t("file.failed", { name: p.file.name })
					}) : /* @__PURE__ */ jsx("span", { children: msg.t("file.uploading", { name: p.file.name }) }),
					p.error ? /* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: "ghost",
						size: "sm",
						"aria-label": msg.t("file.retry", { name: p.file.name }),
						onClick: () => retry(p),
						children: /* @__PURE__ */ jsx(RotateCw, { className: "size-3.5" })
					}) : null,
					/* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: "ghost",
						size: "sm",
						"aria-label": msg.t("file.cancel", { name: p.file.name }),
						onClick: () => cancel(p),
						children: /* @__PURE__ */ jsx(X, { className: "size-3.5" })
					})
				]
			}, `pending-${p.file.name}`))]
		})]
	});
}
//#endregion
export { FileField, UPLOAD_STRATEGIES, rejectionReason };
