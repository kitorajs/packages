"use client";
import { createContext, useContext, useId } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { useResolvedHelp } from "@kitora/form/fields";
import { Button } from "@kitora/ui/button";
import { Input } from "@kitora/ui/input";
import { Link } from "@kitora/ui/link";
import { cn } from "@kitora/ui/utils";
//#region src/ui/parts.tsx
/** The card frame of an auth screen; holds the logo, header, body and footer. */
function CardRoot({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "auth-card",
		className: cn("w-full max-w-[380px] rounded-xl border bg-card p-6 text-[13px] text-card-foreground shadow-sm", className),
		...props
	});
}
/** The card's logo slot, above the header. */
function CardLogo({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "auth-card-logo",
		className: cn("mb-4 flex", className),
		...props
	});
}
/** The card's header, holding the title and description. */
function CardHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "auth-card-header",
		className: cn("mb-5 space-y-1", className),
		...props
	});
}
/** The card's heading, rendered as an `<h1>`. */
function CardTitle({ className, children, ...props }) {
	return /* @__PURE__ */ jsx("h1", {
		"data-slot": "auth-card-title",
		className: cn("text-[17px] font-semibold tracking-tight", className),
		...props,
		children
	});
}
/** The muted line under the card's title. */
function CardDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx("p", {
		"data-slot": "auth-card-description",
		className: cn("text-[13px] leading-relaxed text-muted-foreground", className),
		...props
	});
}
/** The card's main content: the form fields and buttons. */
function CardBody({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "auth-card-body",
		className: cn("space-y-3", className),
		...props
	});
}
/** The card's footer, for links such as "Don't have an account? Sign up". */
function CardFooter({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "auth-card-footer",
		className: cn("mt-5 text-center text-[12.5px] text-muted-foreground", className),
		...props
	});
}
/** `<AuthCard.Root>` and its parts. */
const AuthCard = {
	Root: CardRoot,
	Logo: CardLogo,
	Header: CardHeader,
	Title: CardTitle,
	Description: CardDescription,
	Body: CardBody,
	Footer: CardFooter
};
const FieldContext = /* @__PURE__ */ createContext(null);
/** The ids and invalid flag of the enclosing `<AuthField>`; spread `fieldControlProps()` on a custom control. */
function useAuthField() {
	return useContext(FieldContext);
}
/** aria wiring for the control inside an `<AuthField>`. */
function fieldControlProps(field) {
	if (!field) return {};
	return {
		id: field.id,
		"aria-invalid": field.invalid || void 0,
		"aria-describedby": field.invalid ? field.errorId : field.hintId
	};
}
const shown = (n) => n !== void 0 && n !== null && n !== false && n !== "";
/**
* A label, the control, then the hint or the error, with ids wired for screen readers. The label's line takes the form
* kit's slots: `help` (data, drawn as a "?" right after the label, or inline in place of the hint, through the same
* field / form / app hooks as the form kit's fields), `labelAddon` beside the label and `labelEnd` at the far end, all
* outside the `<label>`, so the control's name stays the label alone.
*/
function AuthField({ label, aside, hint, error, id, name, className, classNames, children, ...slots }) {
	const auto = useId();
	const fid = id ?? auto;
	const ids = {
		id: fid,
		hintId: `${fid}-hint`,
		errorId: `${fid}-error`,
		invalid: Boolean(error)
	};
	const help = useResolvedHelp({
		name: name ?? fid,
		label,
		...slots
	});
	const popover = help.display === "popover" && shown(help.node) ? help.node : null;
	const inline = help.display === "inline" && shown(help.node) ? help.node : null;
	const addon = shown(popover) || shown(slots.labelAddon);
	const end = shown(slots.labelEnd) || shown(aside);
	return /* @__PURE__ */ jsx(FieldContext.Provider, {
		value: ids,
		children: /* @__PURE__ */ jsxs("div", {
			"data-slot": "auth-field",
			"data-invalid": error ? "" : void 0,
			className: cn("grid gap-1.5", className),
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: cn("flex items-center justify-between gap-2", classNames?.labelRow),
					children: [/* @__PURE__ */ jsxs("span", {
						className: "flex min-w-0 items-center gap-1",
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: fid,
							"data-slot": "auth-field-label",
							className: cn("text-[12.5px] font-medium", classNames?.label),
							children: label
						}), addon ? /* @__PURE__ */ jsxs("span", {
							"data-label-addon": "",
							className: "-my-1.5 inline-flex shrink-0 items-center gap-1",
							children: [popover, slots.labelAddon]
						}) : null]
					}), end ? /* @__PURE__ */ jsxs("span", {
						"data-label-end": "",
						className: "inline-flex shrink-0 items-center gap-2",
						children: [slots.labelEnd, aside]
					}) : null]
				}),
				children,
				error ? /* @__PURE__ */ jsx("p", {
					id: ids.errorId,
					"data-slot": "auth-field-error",
					className: cn("text-[12px] text-destructive", classNames?.error),
					children: error
				}) : shown(inline) ? /* @__PURE__ */ jsx("div", {
					id: ids.hintId,
					"data-slot": "auth-field-hint",
					children: inline
				}) : hint ? /* @__PURE__ */ jsx("p", {
					id: ids.hintId,
					"data-slot": "auth-field-hint",
					className: cn("text-[12px] text-muted-foreground", classNames?.hint),
					children: hint
				}) : null
			]
		})
	});
}
/** `@kitora/ui`'s `Input`, compact (13px) and wired to the enclosing field. */
function AuthInput({ className, ...props }) {
	const field = useAuthField();
	return /* @__PURE__ */ jsx(Input, {
		"data-slot": "auth-input",
		...fieldControlProps(field),
		className: cn("rounded-md text-[13px] md:text-[13px]", className),
		...props
	});
}
const TONE_CLASS = {
	error: "border-destructive/30 bg-destructive/8 text-destructive",
	success: "border-emerald-500/30 bg-emerald-500/8 text-emerald-700 dark:text-emerald-400",
	info: "border-border bg-muted/60 text-foreground"
};
const TONE_ICON = {
	error: AlertCircle,
	success: CheckCircle2,
	info: Info
};
/** An inline banner. Errors are announced (`role="alert"`), others politely. */
function AuthMessage({ tone = "error", className, children, ...props }) {
	const Icon = TONE_ICON[tone];
	return /* @__PURE__ */ jsxs("div", {
		role: tone === "error" ? "alert" : "status",
		"data-slot": "auth-message",
		"data-tone": tone,
		className: cn("flex items-start gap-2 rounded-md border px-2.5 py-2 text-[12.5px] leading-snug", TONE_CLASS[tone], className),
		...props,
		children: [/* @__PURE__ */ jsx(Icon, {
			className: "mt-px size-3.5 shrink-0",
			"aria-hidden": true
		}), /* @__PURE__ */ jsx("div", {
			className: "min-w-0 flex-1",
			children
		})]
	});
}
/** A submit button that shows a spinner and `pendingLabel` while `pending`. */
function SubmitButton({ pending, pendingLabel, children, className, ...props }) {
	return /* @__PURE__ */ jsx(Button, {
		type: "submit",
		"data-pending": pending ? "" : void 0,
		loading: pending,
		loadingText: pendingLabel ?? children,
		className: cn("w-full", className),
		...props,
		children
	});
}
/** "──── or ────". */
function AuthDivider({ children = "or", className }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "auth-divider",
		className: cn("flex items-center gap-3 text-[11.5px] uppercase tracking-wide text-muted-foreground", className),
		children: [
			/* @__PURE__ */ jsx("span", { className: "h-px flex-1 bg-border" }),
			children,
			/* @__PURE__ */ jsx("span", { className: "h-px flex-1 bg-border" })
		]
	});
}
/**
* A text-style button for inline actions ("Resend", "Use a backup code"): @kitora/ui's `Link` drawn as a
* `<button>`, so it has the link's colour, hover underline and disabled look and keeps button semantics.
*/
function LinkButton({ className, type = "button", children, ...props }) {
	return /* @__PURE__ */ jsx(Link, {
		render: /* @__PURE__ */ jsx("button", {
			type,
			...props
		}),
		"data-slot": "auth-link-button",
		className,
		children
	});
}
//#endregion
export { AuthCard, AuthDivider, AuthField, AuthInput, AuthMessage, LinkButton, SubmitButton, fieldControlProps, useAuthField };
