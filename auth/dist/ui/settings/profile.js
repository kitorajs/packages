"use client";
import { initials } from "../../core/format.js";
import { EMAIL_PATTERN } from "../../core/roles.js";
import { useAccountAdapter } from "../../react/context.js";
import { useAuthAction } from "../../react/use-action.js";
import { AuthField, AuthInput, AuthMessage, SubmitButton } from "../parts.js";
import { AuthPasswordInput, NewPasswordField } from "../password.js";
import { authFieldProps } from "../field-settings.js";
import { AuthFieldsHelp } from "../fields-help.js";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { BadgeCheck, Clock } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { Checkbox } from "@kitora/ui/checkbox";
import { TruncatedText } from "@kitora/ui/truncate";
import { Avatar, AvatarFallback, AvatarImage } from "@kitora/ui/avatar";
import { SettingsSection } from "@kitora/shell";
//#region src/ui/settings/profile.tsx
/** The avatar every settings preset shows: the image when there is one, else initials. */
function UserAvatar({ user, size = 40, className }) {
	return /* @__PURE__ */ jsxs(Avatar, {
		"data-slot": "user-avatar",
		className,
		style: {
			width: size,
			height: size
		},
		children: [user.avatarUrl ? /* @__PURE__ */ jsx(AvatarImage, {
			src: user.avatarUrl,
			alt: ""
		}) : null, /* @__PURE__ */ jsx(AvatarFallback, {
			className: "bg-primary/12 font-medium text-primary",
			style: { fontSize: Math.round(size * .38) },
			children: initials(user.name, user.email)
		})]
	});
}
/** Settings section for name, username and avatar URL; Save is enabled only when something changed. */
function ProfileSettings({ user, adapter, onSaved, username = true, fields, renderHelp, helpDisplay, className }) {
	const api = useAccountAdapter(adapter);
	const [saved, setSaved] = useState(user);
	const [name, setName] = useState(user.name);
	const [handle, setHandle] = useState(user.username ?? "");
	const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl ?? "");
	const action = useAuthAction(api.updateProfile);
	const dirty = name !== saved.name || handle !== (saved.username ?? "") || avatarUrl !== (saved.avatarUrl ?? "");
	const [done, setDone] = useState(false);
	const submit = async (e) => {
		e.preventDefault();
		if (!name.trim()) return action.setError({
			code: "unknown",
			field: "name",
			message: "Enter your name."
		});
		const result = await action.run({
			name: name.trim(),
			username: handle.trim() || void 0,
			avatarUrl: avatarUrl.trim() || void 0
		});
		if (result?.ok) {
			setSaved(result.value);
			setDone(true);
			onSaved?.(result.value);
		}
	};
	return /* @__PURE__ */ jsx(AuthFieldsHelp, {
		renderHelp,
		helpDisplay,
		children: /* @__PURE__ */ jsx(SettingsSection.Root, {
			className,
			"data-dirty": dirty ? "" : void 0,
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				onChange: () => setDone(false),
				noValidate: true,
				children: [
					/* @__PURE__ */ jsx(SettingsSection.Header, { children: /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(SettingsSection.Title, { children: "Profile" }), /* @__PURE__ */ jsx(SettingsSection.Description, { children: "How you appear to your team." })] }) }),
					/* @__PURE__ */ jsxs(SettingsSection.Body, {
						className: "grid gap-3",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ jsx(UserAvatar, {
									user: {
										name: name || saved.name,
										email: saved.email,
										avatarUrl: avatarUrl || void 0
									},
									size: 44
								}), /* @__PURE__ */ jsxs("div", {
									className: "min-w-0 text-[12px] text-muted-foreground",
									children: [/* @__PURE__ */ jsx(TruncatedText, {
										render: /* @__PURE__ */ jsx("div", {}),
										className: "text-[13px] font-medium text-foreground",
										children: name || saved.name
									}), /* @__PURE__ */ jsx(TruncatedText, {
										render: /* @__PURE__ */ jsx("div", {}),
										children: saved.email
									})]
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "grid items-start gap-3 sm:grid-cols-2",
								children: [/* @__PURE__ */ jsx(AuthField, {
									name: "name",
									...authFieldProps(fields?.name, { label: "Full name" }),
									error: action.error?.field === "name" ? action.message : void 0,
									children: /* @__PURE__ */ jsx(AuthInput, {
										name: "name",
										autoComplete: "name",
										value: name,
										onChange: (e) => setName(e.target.value),
										placeholder: fields?.name?.placeholder
									})
								}), username ? /* @__PURE__ */ jsx(AuthField, {
									name: "username",
									...authFieldProps(fields?.username, {
										label: "Username",
										hint: "Letters, numbers and dashes."
									}),
									children: /* @__PURE__ */ jsx(AuthInput, {
										name: "username",
										autoComplete: "username",
										placeholder: fields?.username?.placeholder,
										value: handle,
										onChange: (e) => setHandle(e.target.value.replace(/[^a-zA-Z0-9-]/g, ""))
									})
								}) : null]
							}),
							/* @__PURE__ */ jsx(AuthField, {
								name: "avatar",
								...authFieldProps(fields?.avatar, {
									label: "Avatar URL",
									hint: "Leave empty to show your initials."
								}),
								children: /* @__PURE__ */ jsx(AuthInput, {
									name: "avatar",
									type: "url",
									inputMode: "url",
									placeholder: fields?.avatar?.placeholder ?? "https://…",
									value: avatarUrl,
									onChange: (e) => setAvatarUrl(e.target.value)
								})
							}),
							action.error && action.error.field !== "name" ? /* @__PURE__ */ jsx(AuthMessage, { children: action.message }) : null
						]
					}),
					/* @__PURE__ */ jsxs(SettingsSection.Footer, { children: [
						done && !dirty ? /* @__PURE__ */ jsx("span", {
							role: "status",
							className: "mr-auto text-[12px] text-emerald-700 dark:text-emerald-400",
							children: "Saved"
						}) : null,
						dirty ? /* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "sm",
							variant: "ghost",
							onClick: () => {
								setName(saved.name);
								setHandle(saved.username ?? "");
								setAvatarUrl(saved.avatarUrl ?? "");
							},
							children: "Discard"
						}) : null,
						/* @__PURE__ */ jsx(SubmitButton, {
							size: "sm",
							className: "w-auto",
							pending: action.pending,
							pendingLabel: "Saving…",
							disabled: !dirty,
							children: "Save"
						})
					] })
				]
			})
		})
	});
}
/** Settings section showing the email and its verification state, with a form to change it that asks for the current password. */
function EmailSettings({ user, adapter, onChanged, fields, renderHelp, helpDisplay, className }) {
	const api = useAccountAdapter(adapter);
	const [editing, setEditing] = useState(false);
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [pending, setPending] = useState(null);
	const action = useAuthAction(api.changeEmail);
	const submit = async (e) => {
		e.preventDefault();
		const next = email.trim().toLowerCase();
		if (!EMAIL_PATTERN.test(next)) return action.setError({
			code: "unknown",
			field: "email",
			message: "Enter a valid email address."
		});
		if (next === user.email.toLowerCase()) return action.setError({
			code: "unknown",
			field: "email",
			message: "That's already your email."
		});
		const result = await action.run({
			email: next,
			password
		});
		if (result?.ok) {
			setPending(result.value.pending);
			setEditing(false);
			setEmail("");
			setPassword("");
			onChanged?.(result.value.pending);
		}
	};
	return /* @__PURE__ */ jsx(AuthFieldsHelp, {
		renderHelp,
		helpDisplay,
		children: /* @__PURE__ */ jsxs(SettingsSection.Root, {
			className,
			"data-editing": editing ? "" : void 0,
			children: [/* @__PURE__ */ jsx(SettingsSection.Header, { children: /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(SettingsSection.Title, { children: "Email address" }), /* @__PURE__ */ jsx(SettingsSection.Description, { children: "Where we send sign-in links and security alerts." })] }) }), /* @__PURE__ */ jsxs(SettingsSection.Body, {
				className: "grid gap-3",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "font-medium",
								children: user.email
							}),
							user.emailVerified ? /* @__PURE__ */ jsxs("span", {
								"data-slot": "verified-badge",
								className: "inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400",
								children: [/* @__PURE__ */ jsx(BadgeCheck, {
									className: "size-3",
									"aria-hidden": true
								}), " Verified"]
							}) : /* @__PURE__ */ jsx("span", {
								className: "rounded-full bg-amber-500/12 px-1.5 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-400",
								children: "Unverified"
							}),
							!editing ? /* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "sm",
								variant: "outline",
								className: "ml-auto",
								onClick: () => setEditing(true),
								children: "Change"
							}) : null
						]
					}),
					pending ? /* @__PURE__ */ jsxs(AuthMessage, {
						tone: "info",
						children: [
							/* @__PURE__ */ jsxs("span", {
								className: "inline-flex items-center gap-1",
								children: [/* @__PURE__ */ jsx(Clock, {
									className: "size-3",
									"aria-hidden": true
								}), " Pending verification:"]
							}),
							" ",
							"we sent a link to ",
							/* @__PURE__ */ jsx("strong", {
								className: "font-medium",
								children: pending
							}),
							". Your email changes once you open it."
						]
					}) : null,
					editing ? /* @__PURE__ */ jsxs("form", {
						onSubmit: submit,
						noValidate: true,
						className: "grid gap-3 rounded-md border bg-muted/30 p-3",
						children: [
							/* @__PURE__ */ jsx(AuthField, {
								name: "email",
								...authFieldProps(fields?.email, { label: "New email" }),
								error: action.error?.field === "email" ? action.message : void 0,
								children: /* @__PURE__ */ jsx(AuthInput, {
									type: "email",
									name: "email",
									autoComplete: "email",
									autoFocus: true,
									value: email,
									onChange: (e) => setEmail(e.target.value),
									placeholder: fields?.email?.placeholder
								})
							}),
							/* @__PURE__ */ jsx(AuthField, {
								name: "password",
								...authFieldProps(fields?.password, {
									label: "Current password",
									hint: "To confirm it's you."
								}),
								error: action.error?.field === "password" ? action.message : void 0,
								children: /* @__PURE__ */ jsx(AuthPasswordInput, {
									name: "password",
									autoComplete: "current-password",
									value: password,
									onChange: (e) => setPassword(e.target.value),
									placeholder: fields?.password?.placeholder
								})
							}),
							action.error && action.error.field !== "email" && action.error.field !== "password" ? /* @__PURE__ */ jsx(AuthMessage, { children: action.message }) : null,
							/* @__PURE__ */ jsxs("div", {
								className: "flex justify-end gap-2",
								children: [/* @__PURE__ */ jsx(Button, {
									type: "button",
									size: "sm",
									variant: "ghost",
									onClick: () => {
										setEditing(false);
										action.reset();
									},
									children: "Cancel"
								}), /* @__PURE__ */ jsx(SubmitButton, {
									size: "sm",
									className: "w-auto",
									pending: action.pending,
									pendingLabel: "Sending…",
									disabled: !email || !password,
									children: "Send verification link"
								})]
							})
						]
					}) : null
				]
			})]
		})
	});
}
/** Settings section to change the password, with fields for the current one, a new one with meter and checklist, and a confirm, plus an option to sign out other devices. */
function ChangePasswordForm({ adapter, policy, userInputs, onChanged, fields, renderHelp, helpDisplay, className }) {
	const api = useAccountAdapter(adapter);
	const [current, setCurrent] = useState("");
	const [next, setNext] = useState("");
	const [confirm, setConfirm] = useState("");
	const [signOutOthers, setSignOutOthers] = useState(true);
	const [acceptable, setAcceptable] = useState(false);
	const [done, setDone] = useState(false);
	const action = useAuthAction(api.changePassword);
	const mismatch = confirm.length > 0 && confirm !== next;
	const submit = async (e) => {
		e.preventDefault();
		if (!acceptable) return action.setError({
			code: "weak-password",
			field: "next"
		});
		if (next !== confirm) return action.setError({
			code: "unknown",
			field: "confirm",
			message: "The passwords don't match."
		});
		if (next === current) return action.setError({
			code: "unknown",
			field: "next",
			message: "Choose a password you haven't used here."
		});
		if ((await action.run({
			current,
			next,
			signOutOthers
		}))?.ok) {
			setCurrent("");
			setNext("");
			setConfirm("");
			setDone(true);
			onChanged?.();
		}
	};
	const fieldError = (field) => action.error?.field === field ? action.message ?? void 0 : void 0;
	return /* @__PURE__ */ jsx(AuthFieldsHelp, {
		renderHelp,
		helpDisplay,
		children: /* @__PURE__ */ jsx(SettingsSection.Root, {
			className,
			children: /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				onChange: () => setDone(false),
				noValidate: true,
				children: [
					/* @__PURE__ */ jsx(SettingsSection.Header, { children: /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(SettingsSection.Title, { children: "Password" }), /* @__PURE__ */ jsx(SettingsSection.Description, { children: "Use a long password you don't use anywhere else." })] }) }),
					/* @__PURE__ */ jsxs(SettingsSection.Body, {
						className: "grid gap-3",
						children: [
							/* @__PURE__ */ jsx(AuthField, {
								name: "current",
								...authFieldProps(fields?.current, { label: "Current password" }),
								error: fieldError("current"),
								children: /* @__PURE__ */ jsx(AuthPasswordInput, {
									name: "current-password",
									autoComplete: "current-password",
									value: current,
									onChange: (e) => setCurrent(e.target.value),
									placeholder: fields?.current?.placeholder
								})
							}),
							/* @__PURE__ */ jsx(NewPasswordField, {
								...authFieldProps(fields?.next, { label: "New password" }),
								placeholder: fields?.next?.placeholder,
								value: next,
								onValueChange: setNext,
								policy,
								userInputs,
								onAcceptableChange: setAcceptable,
								error: fieldError("next")
							}),
							/* @__PURE__ */ jsx(AuthField, {
								name: "confirm",
								...authFieldProps(fields?.confirm, { label: "Confirm new password" }),
								error: fieldError("confirm") ?? (mismatch ? "The passwords don't match." : void 0),
								children: /* @__PURE__ */ jsx(AuthPasswordInput, {
									name: "confirm-password",
									autoComplete: "new-password",
									capsLockHint: false,
									value: confirm,
									onChange: (e) => setConfirm(e.target.value),
									placeholder: fields?.confirm?.placeholder
								})
							}),
							/* @__PURE__ */ jsxs("label", {
								className: "flex items-center gap-2 text-[12.5px]",
								children: [/* @__PURE__ */ jsx(Checkbox, {
									checked: signOutOthers,
									onCheckedChange: (v) => setSignOutOthers(v)
								}), "Sign out of all other sessions"]
							}),
							action.error && ![
								"current",
								"next",
								"confirm"
							].includes(action.error.field ?? "") ? /* @__PURE__ */ jsx(AuthMessage, { children: action.message }) : null,
							done ? /* @__PURE__ */ jsxs(AuthMessage, {
								tone: "success",
								children: ["Password changed", signOutOthers ? ". Other sessions were signed out." : "."]
							}) : null
						]
					}),
					/* @__PURE__ */ jsx(SettingsSection.Footer, { children: /* @__PURE__ */ jsx(SubmitButton, {
						size: "sm",
						className: "w-auto",
						pending: action.pending,
						pendingLabel: "Updating…",
						disabled: !current || !next || !confirm,
						children: "Update password"
					}) })
				]
			})
		})
	});
}
//#endregion
export { ChangePasswordForm, EmailSettings, ProfileSettings, UserAvatar };
