"use client";
import { parseInviteEmails } from "../../core/roles.js";
import { useTeamAdapter } from "../../react/context.js";
import { useControllableState } from "../../react/controllable.js";
import { useAuthAction } from "../../react/use-action.js";
import { AuthField, AuthMessage, SubmitButton } from "../parts.js";
import { authFieldProps, fieldSlots } from "../field-settings.js";
import { RoleSelect } from "./members-table.js";
import { useId, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { UserPlus, X } from "lucide-react";
import { GroupTitle } from "@kitora/form/fields";
import { Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
import { EnsureOverlayUi, Modal } from "@kitora/overlay";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/team/invite.tsx
/** Adds the emails in `text` to `chips`, classifying each against `existing` and the chips already there. */
function addInviteChips(chips, text, existing) {
	const parsed = parseInviteEmails(text, [...existing, ...chips.map((c) => c.email)]);
	return [
		...chips,
		...parsed.valid.map((email) => ({
			email,
			state: "valid"
		})),
		...parsed.duplicates.map((email) => ({
			email,
			state: "duplicate"
		})),
		...parsed.invalid.map((email) => ({
			email,
			state: "invalid"
		}))
	];
}
const CHIP_CLASS = {
	valid: "bg-muted text-foreground",
	invalid: "bg-destructive/10 text-destructive line-through decoration-destructive/40",
	duplicate: "bg-amber-500/10 text-amber-700 dark:text-amber-400"
};
const CHIP_TITLE = {
	valid: "",
	invalid: "Not a valid email",
	duplicate: "Already a member or listed twice"
};
const DEFAULT_MAX_INVITES = 50;
/** The inline invite form: pasted or typed emails become chips, then a role, an optional note and Send. */
function InviteMembers({ roles, defaultRoleId, existing = [], adapter, onInvited, withMessage = true, max = DEFAULT_MAX_INVITES, fields, className }) {
	const emailsId = useId();
	const noteId = useId();
	const team = useTeamAdapter(adapter);
	const invite = useAuthAction(team.invite);
	const [chips, setChips] = useState([]);
	const [draft, setDraft] = useState("");
	const [roleId, setRoleId] = useState(defaultRoleId ?? roles[roles.length - 1]?.id ?? "");
	const [message, setMessage] = useState("");
	const [sent, setSent] = useState(null);
	const valid = chips.filter((c) => c.state === "valid");
	const flagged = chips.length - valid.length;
	const commit = (text) => {
		if (!text.trim()) return;
		setChips((c) => addInviteChips(c, text, existing));
		setDraft("");
		setSent(null);
	};
	const onKeyDown = (e) => {
		if (e.key === "Enter" || e.key === "," || e.key === " " || e.key === "Tab") {
			if (draft.trim()) {
				e.preventDefault();
				commit(draft);
			}
		} else if (e.key === "Backspace" && draft === "" && chips.length) setChips((c) => c.slice(0, -1));
	};
	const onPaste = (e) => {
		e.preventDefault();
		commit(draft + " " + e.clipboardData.getData("text"));
	};
	return /* @__PURE__ */ jsxs("form", {
		"data-slot": "invite-members",
		className: cn("grid gap-3 text-[13px]", className),
		onSubmit: async (e) => {
			e.preventDefault();
			const emails = (draft.trim() ? addInviteChips(chips, draft, existing) : chips).filter((c) => c.state === "valid").map((c) => c.email);
			if (!emails.length) {
				invite.setError({
					code: "unknown",
					message: "Add at least one valid email."
				});
				return;
			}
			if (emails.length > max) {
				invite.setError({
					code: "unknown",
					message: `Invite at most ${max} people at a time.`
				});
				return;
			}
			const r = await invite.run({
				emails,
				roleId,
				message: message.trim() || void 0
			});
			if (r?.ok) {
				setChips([]);
				setDraft("");
				setMessage("");
				setSent(r.value.length);
				onInvited?.(r.value);
			}
		},
		children: [
			/* @__PURE__ */ jsx(AuthField, {
				id: emailsId,
				name: "emails",
				...authFieldProps(fields?.emails, {
					label: "Email addresses",
					hint: /* @__PURE__ */ jsxs(Fragment, { children: [
						valid.length,
						" to invite",
						flagged ? ` · ${flagged} skipped (invalid or already a member)` : ""
					] })
				}),
				classNames: { hint: "tabular-nums" },
				children: /* @__PURE__ */ jsxs("div", {
					className: "flex min-h-16 flex-wrap content-start items-center gap-1 rounded-md border border-input p-1.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/40 dark:bg-input/30",
					children: [chips.map((chip, i) => /* @__PURE__ */ jsx(IconName, {
						label: CHIP_TITLE[chip.state],
						hint: true,
						children: /* @__PURE__ */ jsxs("span", {
							"data-slot": "invite-chip",
							"data-state": chip.state,
							className: cn("inline-flex h-6 items-center gap-1 rounded pr-0.5 pl-1.5 text-[12px]", CHIP_CLASS[chip.state]),
							children: [
								chip.email,
								chip.state !== "valid" ? /* @__PURE__ */ jsxs("span", {
									className: "sr-only",
									children: [
										"(",
										CHIP_TITLE[chip.state],
										")"
									]
								}) : null,
								/* @__PURE__ */ jsx(Button, {
									variant: "ghost",
									size: "icon-xs",
									"aria-label": `Remove ${chip.email}`,
									onClick: () => setChips((c) => c.filter((_, k) => k !== i)),
									className: "size-4 rounded text-current hover:bg-foreground/10",
									children: /* @__PURE__ */ jsx(X, { className: "size-3" })
								})
							]
						})
					}, `${chip.email}-${i}`)), /* @__PURE__ */ jsx("input", {
						id: emailsId,
						"aria-describedby": `${emailsId}-hint`,
						value: draft,
						onChange: (e) => setDraft(e.target.value),
						onKeyDown,
						onPaste,
						onBlur: () => commit(draft),
						placeholder: chips.length ? "" : fields?.emails?.placeholder ?? "name@company.com, … (paste a list)",
						className: "h-6 min-w-[160px] flex-1 bg-transparent px-1 text-[12.5px] outline-none placeholder:text-muted-foreground/70"
					})]
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ jsx(GroupTitle, {
					name: "role",
					label: fields?.role?.label ?? "Role",
					...fieldSlots(fields?.role),
					className: "text-[12.5px] font-medium"
				}), /* @__PURE__ */ jsx(RoleSelect, {
					label: "Invite as",
					roles,
					value: roleId,
					onValueChange: setRoleId
				})]
			}),
			withMessage ? /* @__PURE__ */ jsx(AuthField, {
				id: noteId,
				name: "note",
				...authFieldProps(fields?.note, { label: /* @__PURE__ */ jsxs(Fragment, { children: ["Personal note ", /* @__PURE__ */ jsx("span", {
					className: "font-normal text-muted-foreground",
					children: "(optional)"
				})] }) }),
				children: /* @__PURE__ */ jsx("textarea", {
					id: noteId,
					placeholder: fields?.note?.placeholder,
					"aria-describedby": fields?.note?.description ? `${noteId}-hint` : void 0,
					value: message,
					onChange: (e) => setMessage(e.target.value),
					rows: 2,
					className: "resize-none rounded-md border border-input bg-transparent px-2.5 py-1.5 text-[12.5px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 dark:bg-input/30"
				})
			}) : null,
			invite.message ? /* @__PURE__ */ jsx(AuthMessage, { children: invite.message }) : null,
			sent !== null ? /* @__PURE__ */ jsx(AuthMessage, {
				tone: "success",
				children: sent === 1 ? "1 invite sent." : `${sent} invites sent.`
			}) : null,
			/* @__PURE__ */ jsxs(SubmitButton, {
				size: "sm",
				className: "w-fit",
				pending: invite.pending,
				pendingLabel: "Sending…",
				children: [
					/* @__PURE__ */ jsx(UserPlus, {}),
					"Send ",
					valid.length > 1 ? `${valid.length} invites` : "invite"
				]
			})
		]
	});
}
/** The invite form in the overlay kit's `Modal` (shared stack, focus return, Escape); closes after a successful send. Open is controlled or uncontrolled. */
function InviteDialog({ trigger, open: openProp, onOpenChange, onInvited, ...props }) {
	const [open, setOpen] = useControllableState({
		value: openProp,
		defaultValue: false,
		onChange: onOpenChange
	});
	return /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(Modal, {
		size: "sm",
		open,
		onOpenChange: (next) => setOpen(next),
		trigger: /* @__PURE__ */ jsx(Button, {
			size: "sm",
			children: trigger ?? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(UserPlus, {}), "Invite people"] })
		}),
		title: "Invite people",
		description: "They get an email with a link to join. Invites expire after 7 days.",
		children: /* @__PURE__ */ jsx(InviteMembers, {
			...props,
			onInvited: (members) => {
				onInvited?.(members);
				setOpen(false);
			}
		})
	}) });
}
//#endregion
export { InviteDialog, InviteMembers, addInviteChips };
