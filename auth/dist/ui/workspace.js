"use client";
import { AuthCard, AuthMessage, SubmitButton } from "./parts.js";
import { fieldSlots } from "./field-settings.js";
import { useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Building2 } from "lucide-react";
import { TextField } from "@kitora/form/fields";
import { Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
import { Form, useForm, useFormValue } from "@kitora/form/react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@kitora/ui/dialog";
//#region src/ui/workspace.tsx
/** The longest address {@link slugify} makes, and the form accepts. */
const WORKSPACE_SLUG_MAX = 48;
/** An address the form accepts: lowercase letters and digits, single dashes between them. */
const WORKSPACE_SLUG_PATTERN = "[a-z0-9]+(?:-[a-z0-9]+)*";
/** A name as an address: accents dropped, lowercase, anything else a single dash, trimmed to {@link WORKSPACE_SLUG_MAX}. */
function slugify(name) {
	return name.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48).replace(/-+$/, "");
}
/** Every text the workspace parts show; pass a partial `messages` to change some. */
const WORKSPACE_MESSAGES = {
	name: "Workspace name",
	namePlaceholder: "Acme Inc.",
	slug: "Workspace address",
	slugHint: "Lowercase letters, digits and dashes.",
	slugInvalid: "Use lowercase letters, digits and single dashes.",
	checking: "Checking the address…",
	submit: "Create workspace",
	pending: "Creating…",
	cancel: "Cancel",
	dialogTitle: "Create a workspace",
	dialogDescription: "A workspace holds your team's projects and members.",
	firstTitle: "Create your first workspace",
	firstDescription: "A workspace holds your team's projects and members. You can invite people once it exists."
};
/** The delay before {@link CreateWorkspaceFormProps.checkSlug} runs after the address changes, ms. */
const SLUG_CHECK_DELAY_MS = 350;
const isFieldError = (error) => typeof error === "object" && error !== null && "field" in error && "message" in error;
const messageOf = (error) => error instanceof Error ? error.message : typeof error === "string" ? error : "Something went wrong.";
/** The create-workspace form; see the file header. */
function CreateWorkspaceForm({ onSubmit, value, onValueChange, defaultValue, error, pending = false, slugify: toSlug = slugify, checkSlug, slugPrefix, onCancel, messages, autoFocus = true, className, fields, renderHelp, helpDisplay, children }) {
	const m = {
		...WORKSPACE_MESSAGES,
		...messages
	};
	const startName = value?.name ?? defaultValue?.name ?? "";
	const startSlug = value?.slug ?? defaultValue?.slug ?? toSlug(startName);
	const store = useForm({
		defaultValues: {
			...defaultValue,
			name: startName,
			slug: startSlug
		},
		value,
		onChange: onValueChange ? (next) => onValueChange(next) : void 0,
		validateOn: "blur",
		revalidateOn: "change"
	});
	const name = useFormValue(store, "name");
	const slug = useFormValue(store, "slug");
	const suggested = useRef(startSlug);
	useEffect(() => {
		const current = store.getValue("slug");
		if (current !== suggested.current && current !== "") return;
		const next = toSlug(name);
		suggested.current = next;
		if (next !== current) store.setValue("slug", next, { origin: "user" });
	}, [
		name,
		store,
		toSlug
	]);
	const check = useRef(checkSlug);
	useEffect(() => {
		check.current = checkSlug;
	});
	const checks = checkSlug !== void 0;
	const [checking, setChecking] = useState(false);
	const [taken, setTaken] = useState(null);
	useEffect(() => {
		setTaken(null);
		if (!checks || slug === "" || !new RegExp(`^[a-z0-9]+(?:-[a-z0-9]+)*$`).test(slug)) return;
		const ac = new AbortController();
		const timer = setTimeout(() => {
			setChecking(true);
			check.current?.(slug, ac.signal).then((problem) => !ac.signal.aborted && setTaken(problem ?? null)).catch(() => {}).finally(() => !ac.signal.aborted && setChecking(false));
		}, 350);
		return () => {
			ac.abort();
			clearTimeout(timer);
			setChecking(false);
		};
	}, [slug, checks]);
	const [failure, setFailure] = useState(null);
	const fieldError = isFieldError(error) ? error : taken ? {
		field: "slug",
		message: taken
	} : null;
	const errorField = fieldError?.field;
	const errorMessage = fieldError?.message;
	useEffect(() => {
		store.setServerErrors(errorField && errorMessage ? [{
			path: errorField,
			message: errorMessage
		}] : []);
	}, [
		store,
		errorField,
		errorMessage
	]);
	const formError = error !== void 0 && error !== null && error !== false && !isFieldError(error) ? error : failure;
	const [submitting, setSubmitting] = useState(false);
	const busy = pending || submitting;
	const submit = async (values) => {
		const workspace = values;
		setFailure(null);
		setSubmitting(true);
		try {
			const problem = check.current ? await check.current(workspace.slug, new AbortController().signal) : null;
			if (problem) {
				setTaken(problem);
				return;
			}
			await onSubmit({
				...workspace,
				name: workspace.name.trim(),
				slug: workspace.slug
			});
		} catch (e) {
			setFailure(messageOf(e));
		} finally {
			setSubmitting(false);
		}
	};
	return /* @__PURE__ */ jsxs(Form, {
		form: store,
		onSubmit: submit,
		renderHelp,
		helpDisplay,
		className: cn("flex flex-col gap-4", className),
		"data-slot": "create-workspace-form",
		"aria-busy": busy || void 0,
		children: [
			/* @__PURE__ */ jsx(TextField, {
				name: "name",
				label: fields?.name?.label ?? m.name,
				description: fields?.name?.description,
				placeholder: fields?.name?.placeholder ?? m.namePlaceholder,
				...fieldSlots(fields?.name),
				required: true,
				maxLength: 80,
				autoFocus,
				disabled: busy,
				autoComplete: "organization"
			}),
			/* @__PURE__ */ jsx(TextField, {
				name: "slug",
				label: fields?.slug?.label ?? m.slug,
				description: checking ? m.checking : fields?.slug?.description ?? m.slugHint,
				placeholder: fields?.slug?.placeholder,
				...fieldSlots(fields?.slug),
				prefix: slugPrefix,
				required: true,
				maxLength: 48,
				rules: [{
					rule: "pattern",
					value: `^${WORKSPACE_SLUG_PATTERN}$`,
					message: m.slugInvalid
				}],
				disabled: busy,
				autoComplete: "off"
			}),
			children,
			formError ? /* @__PURE__ */ jsx(AuthMessage, { children: formError }) : null,
			/* @__PURE__ */ jsxs("div", {
				className: cn("flex gap-2", onCancel ? "justify-end" : ""),
				children: [onCancel ? /* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "outline",
					disabled: busy,
					onClick: onCancel,
					children: m.cancel
				}) : null, /* @__PURE__ */ jsx(SubmitButton, {
					pending: busy,
					pendingLabel: m.pending,
					className: onCancel ? "w-auto" : void 0,
					children: m.submit
				})]
			})
		]
	});
}
/** The create-workspace form in a dialog; see the file header. A fresh form each time it opens. */
function CreateWorkspaceDialog({ open, onOpenChange, returnFocus, title, description, onSubmit, ...form }) {
	const m = {
		...WORKSPACE_MESSAGES,
		...form.messages
	};
	return /* @__PURE__ */ jsx(Dialog, {
		open,
		onOpenChange: (next) => onOpenChange(next),
		children: /* @__PURE__ */ jsxs(DialogContent, {
			className: "sm:max-w-md",
			finalFocus: returnFocus,
			"data-slot": "create-workspace-dialog",
			children: [/* @__PURE__ */ jsxs(DialogHeader, { children: [/* @__PURE__ */ jsx(DialogTitle, { children: title ?? m.dialogTitle }), /* @__PURE__ */ jsx(DialogDescription, { children: description ?? m.dialogDescription })] }), open ? /* @__PURE__ */ jsx(CreateWorkspaceForm, {
				...form,
				onCancel: () => onOpenChange(false),
				onSubmit: async (workspace) => {
					await onSubmit(workspace);
					onOpenChange(false);
				}
			}) : null]
		})
	});
}
/** The first-run page for a signed-in user with no workspace: a centred card with the form; see the file header. */
function FirstWorkspacePage({ logo, title, description, footer, pageClassName, ...form }) {
	const m = {
		...WORKSPACE_MESSAGES,
		...form.messages
	};
	return /* @__PURE__ */ jsxs("main", {
		"data-slot": "first-workspace-page",
		className: cn("flex min-h-full w-full flex-col items-center justify-center gap-4 bg-muted/40 p-4", pageClassName),
		children: [/* @__PURE__ */ jsxs(AuthCard.Root, {
			className: "max-w-[420px]",
			children: [
				/* @__PURE__ */ jsx(AuthCard.Logo, { children: logo ?? /* @__PURE__ */ jsx("span", {
					className: "grid size-9 place-items-center rounded-lg bg-primary/10 text-primary",
					children: /* @__PURE__ */ jsx(Building2, {
						className: "size-4.5",
						"aria-hidden": true
					})
				}) }),
				/* @__PURE__ */ jsxs(AuthCard.Header, { children: [/* @__PURE__ */ jsx(AuthCard.Title, { children: title ?? m.firstTitle }), /* @__PURE__ */ jsx(AuthCard.Description, { children: description ?? m.firstDescription })] }),
				/* @__PURE__ */ jsx(CreateWorkspaceForm, { ...form })
			]
		}), footer ? /* @__PURE__ */ jsx("div", {
			className: "text-[12.5px] text-muted-foreground",
			children: footer
		}) : null]
	});
}
//#endregion
export { CreateWorkspaceDialog, CreateWorkspaceForm, FirstWorkspacePage, SLUG_CHECK_DELAY_MS, WORKSPACE_MESSAGES, WORKSPACE_SLUG_MAX, WORKSPACE_SLUG_PATTERN, slugify };
