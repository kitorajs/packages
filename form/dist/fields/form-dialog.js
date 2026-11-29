"use client";
import { EN_MESSAGES } from "../core/messages.js";
import { isSubmitError } from "../core/submit-error.js";
import { mapErrors } from "../core/map-errors.js";
import { commitSubForm, commitSubFormPick, subFormSeed, subFormSeedFrom, subFormSeedPick } from "../core/sub-form.js";
import { useFormStore, useResolvedName } from "../react/context.js";
import { useMessages } from "../react/messages.js";
import { useForm } from "../react/hooks.js";
import { Form } from "../react/components.js";
import { FIELD_GAP_CLASS } from "./layout-model.js";
import { OverlayBoundary } from "./overlay-boundary.js";
import { useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { OverlayBody, OverlayFooter, OverlayHeader, PresetOverlay, useCloseGuard, useOverlay } from "@kitora/overlay";
import { Plus } from "lucide-react";
import { Button, buttonVariants } from "@kitora/ui/button";
//#region src/fields/form-dialog.tsx
/** Dialog widths → the overlay kit's modal size step (`md` fits a short form, `lg` a stepped flow). */
const FORM_DIALOG_SIZES = {
	md: "md",
	lg: "lg"
};
/** Where a FormSheet slides in from. */
const SHEET_SIDES = [
	"right",
	"left",
	"top",
	"bottom"
];
/** The form kit's physical sides → the overlay kit's logical ones (`right` is `end` in LTR, and mirrors in RTL). */
const KIT_SIDE = {
	right: "end",
	left: "start",
	top: "top",
	bottom: "bottom"
};
/**
* English texts of the dialog chrome — a view of the catalog's `dialog.*` keys
* (core/messages.ts), kept for callers that read it. The dialog speaks the
* form's locale; `submitLabel` / `cancelLabel` override per dialog.
*/
const FORM_DIALOG_TEXT = {
	submit: EN_MESSAGES["dialog.save"],
	pending: EN_MESSAGES["dialog.saving"],
	cancel: EN_MESSAGES["dialog.cancel"],
	discardTitle: EN_MESSAGES["dialog.discardTitle"],
	discardBody: EN_MESSAGES["dialog.discardBody"],
	discard: EN_MESSAGES["dialog.discard"],
	keep: EN_MESSAGES["dialog.keep"],
	retry: EN_MESSAGES["dialog.retry"]
};
/** The default submit text of a {@link relatedForm} dialog (a component, so it reads the form's locale inside the render prop). */
function CreateText() {
	return /* @__PURE__ */ jsx(Fragment, { children: useMessages().t("dialog.create") });
}
/**
* The discard guard: dirty while the store is, and then asks with the form's
* own (localized) copy. A `programmatic` close — the host flipping a
* controlled `open` to false — is the host's decision and is allowed without asking.
*/
function discardGuard(store, t) {
	return {
		dirty: () => store.isDirty(),
		check: (attempt) => attempt.reason === "programmatic" ? "allow" : { confirm: {
			title: t("dialog.discardTitle"),
			description: t("dialog.discardBody"),
			confirmLabel: t("dialog.discard"),
			cancelLabel: t("dialog.keep"),
			destructive: true
		} }
	};
}
/** The overlay entry's content: its own store, the guard, header / scrolling body / sticky footer. */
function DialogForm({ title, description, form, onSubmit, onSuccess, children, submitLabel, cancelLabel, submit = true, disableUntilComplete = false, confirmDiscard }) {
	const msg = useMessages();
	const ctl = useOverlay();
	const store = useForm(form);
	useCloseGuard(confirmDiscard === false ? null : discardGuard(store, msg.t));
	return /* @__PURE__ */ jsx("div", {
		className: "contents rounded-[inherit]",
		onSubmit: (e) => e.stopPropagation(),
		children: /* @__PURE__ */ jsxs(Form, {
			form: store,
			className: "flex min-h-0 flex-1 flex-col rounded-[inherit]",
			onSubmit: async (payload, ctx) => {
				const result = await onSubmit(payload, ctx);
				onSuccess?.(result);
				ctl.resolve(result);
				return result;
			},
			children: [
				/* @__PURE__ */ jsx(OverlayHeader, {
					title,
					description
				}),
				/* @__PURE__ */ jsxs(OverlayBody, {
					className: "flex flex-col gap-4",
					children: [/* @__PURE__ */ jsx("div", {
						className: `flex flex-col ${FIELD_GAP_CLASS}`,
						children: typeof children === "function" ? children(store) : children
					}), /* @__PURE__ */ jsx(Form.Status, {
						className: "outline-none",
						error: (err, { retry }) => /* @__PURE__ */ jsxs("p", {
							className: "rounded-md border border-destructive/30 bg-destructive/5 px-2.5 py-1.5 text-xs text-destructive",
							children: [err.message, retry ? /* @__PURE__ */ jsx("button", {
								type: "button",
								className: "ms-2 underline underline-offset-2",
								onClick: retry,
								children: msg.t("dialog.retry")
							}) : null]
						})
					})]
				}),
				/* @__PURE__ */ jsxs(OverlayFooter, { children: [/* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "outline",
					size: "sm",
					onClick: () => void ctl.close("close-button"),
					children: cancelLabel ?? msg.t("dialog.cancel")
				}), submit ? /* @__PURE__ */ jsx(Form.Submit, {
					pendingLabel: msg.t("dialog.saving"),
					disableUntilComplete,
					className: buttonVariants({ size: "sm" }),
					children: submitLabel ?? msg.t("dialog.save")
				}) : null] })
			]
		})
	});
}
function FormDialogChrome(props) {
	const { trigger, variant, side = "right" } = props;
	const [ownOpen, setOwnOpen] = useState(false);
	const open = props.open ?? ownOpen;
	const setOpen = (next) => {
		if (props.open === void 0) setOwnOpen(next);
		props.onOpenChange?.(next);
	};
	return /* @__PURE__ */ jsx(OverlayBoundary, { children: /* @__PURE__ */ jsx(PresetOverlay, {
		kind: "dialog",
		surface: variant === "sheet" ? "sheet" : "center",
		presentation: variant === "sheet" ? { side: KIT_SIDE[side] } : { size: FORM_DIALOG_SIZES[props.size ?? "md"] },
		open,
		onOpenChange: (next, reason) => {
			if (next && reason === null && open) return;
			setOpen(next);
		},
		trigger,
		content: /* @__PURE__ */ jsx(DialogForm, { ...props })
	}) });
}
/** A form in a centered modal dialog. */
function FormDialog(props) {
	return /* @__PURE__ */ jsx(FormDialogChrome, {
		...props,
		variant: "dialog"
	});
}
/** A form in a drawer (sheet) sliding in from `side` (default right). */
function FormSheet(props) {
	return /* @__PURE__ */ jsx(FormDialogChrome, {
		...props,
		variant: "sheet"
	});
}
/**
* A FormDialog over a slice of a parent form (G3): each open seeds a scratch
* store from the parent at `scope`; it can hold its own `<Wizard>` (pass
* `submit={false}` so the wizard's last step is the only finish); submitting
* writes the slice plus `set` into the parent as ONE undo step and ONE change
* event; Cancel (or the discard guard) leaves the parent untouched.
*/
function SubFormDialog({ parent, scope, empty, form, set, onCommit, onBeforeCommit, parentContext, ...dialog }) {
	const context = parentContext ? {
		...form?.context,
		...parentContext(parent.getValues())
	} : form?.context;
	return /* @__PURE__ */ jsx(FormDialog, {
		...dialog,
		form: {
			...form,
			context,
			defaultValues: subFormSeed(parent, scope, empty)
		},
		onSubmit: async (values) => {
			await runBeforeCommit(onBeforeCommit, values);
			commitSubForm(parent, scope, values, set?.(values) ?? []);
			onCommit?.(values);
		}
	});
}
/** Await a pre-commit hook; a failure becomes the dialog's submit error (the server's message through `mapErrors`). */
async function runBeforeCommit(hook, values) {
	if (!hook) return;
	try {
		await hook(values);
	} catch (e) {
		throw isSubmitError(e) ? e : mapErrors(e) ?? e;
	}
}
/**
* Gap D: {@link SubFormDialog} over SIBLING
* top-level keys instead of one object slice — a settings modal over three keys
* of a flat GraphQL input, or a single-value modal (`pick={["webhookUrl"]}`).
* Each open seeds a scratch store with exactly the picked keys; Save writes each
* key the parent holds plus `set` as ONE undo step and ONE change event (whose
* `paths` autosave reads); Cancel writes nothing.
*/
function PickSubFormDialog({ parent, pick, empty, form, set, onBeforeCommit, onCommit, ...dialog }) {
	return /* @__PURE__ */ jsx(FormDialog, {
		...dialog,
		form: {
			...form,
			defaultValues: subFormSeedPick(parent, pick, empty)
		},
		onSubmit: async (values) => {
			await runBeforeCommit(onBeforeCommit, values);
			commitSubFormPick(parent, pick, values, set?.(values) ?? []);
			onCommit?.(values);
		}
	});
}
/**
* G3 inside a repeater: a sub-form over the ROW (or any scope) this dialog
* renders in — a per-row "manual access" modal that edits the row in a scratch
* store and, on Complete, writes the row plus `set` back as ONE undo step and
* ONE change event. Render it inside the row (a `<FieldArray>` row template):
* the row's path comes from the render scope, and the parent store from the
* `<Form>` around it. `Row` types `empty`, `set` and the seed (a runtime path
* cannot be typed, so the row's shape is the caller's claim, like a FieldArray
* row type). Cancel leaves the row untouched.
*/
function RowSubFormDialog({ empty, form, set, onCommit, rowContext, ...dialog }) {
	const parent = useFormStore();
	const path = useResolvedName(".");
	const seed = subFormSeedFrom(parent.getValue(path), empty);
	const context = rowContext ? {
		...form?.context,
		...rowContext(seed)
	} : form?.context;
	return /* @__PURE__ */ jsx(FormDialog, {
		...dialog,
		form: {
			...form,
			context,
			defaultValues: seed
		},
		onSubmit: (values) => {
			const writes = set?.(values) ?? [];
			parent.batch(() => {
				parent.setValue(path, values, { origin: "user" });
				for (const w of writes) {
					const at = `${path}.${w.path}`;
					const value = w.value;
					parent.setValue(at, value, { origin: "user" });
				}
			}, { origin: "user" });
			onCommit?.(values);
		}
	});
}
/** Build a {@link CreateRelatedSpec}: a FormDialog whose success adds and selects the created option. */
function relatedForm(o) {
	return {
		label: o.label,
		render: ({ open, onOpenChange, onCreated }) => /* @__PURE__ */ jsx(FormDialog, {
			title: o.title ?? o.label,
			open,
			onOpenChange,
			form: o.form,
			onSubmit: (values) => o.onCreate(values),
			onSuccess: onCreated,
			submitLabel: o.submitLabel ?? /* @__PURE__ */ jsx(CreateText, {}),
			children: o.fields
		})
	};
}
/** The "+ New …" button and its dialog, rendered under a select-like field. */
function CreateRelatedButton({ spec, disabled, onCreated }) {
	const [open, setOpen] = useState(false);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("button", {
		type: "button",
		disabled,
		className: "inline-flex items-center gap-1 self-start text-xs text-primary hover:underline disabled:opacity-50",
		onClick: () => setOpen(true),
		children: [/* @__PURE__ */ jsx(Plus, { className: "size-3" }), spec.label]
	}), spec.render({
		open,
		onOpenChange: setOpen,
		onCreated
	})] });
}
//#endregion
export { CreateRelatedButton, FORM_DIALOG_SIZES, FORM_DIALOG_TEXT, FormDialog, FormSheet, PickSubFormDialog, RowSubFormDialog, SHEET_SIDES, SubFormDialog, relatedForm };
