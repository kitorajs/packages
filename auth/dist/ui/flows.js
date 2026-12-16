"use client";
import { INITIAL_AUTH_FLOW, authFlowReducer } from "../core/flow.js";
import { formatCountdown, maskEmail } from "../core/format.js";
import { EMAIL_PATTERN } from "../core/roles.js";
import { useAuthAdapter, useAuthKit } from "../react/context.js";
import { useControllableState } from "../react/controllable.js";
import { useAuthAction } from "../react/use-action.js";
import { useCooldown } from "../react/use-cooldown.js";
import { AuthCard, AuthDivider, AuthField, AuthInput, AuthMessage, LinkButton, SubmitButton } from "./parts.js";
import { AuthPasswordInput, NewPasswordField } from "./password.js";
import { OtpField } from "./otp.js";
import { OAuthButtons } from "./oauth.js";
import { authFieldProps } from "./field-settings.js";
import { AuthFieldsHelp } from "./fields-help.js";
import { useReducer, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ArrowLeft, KeyRound, MailCheck, MessageSquareText, ShieldCheck, Smartphone } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
import { Checkbox } from "@kitora/ui/checkbox";
import { NOT_A_CREDENTIAL_ATTRS, VERBATIM_INPUT_ATTRS } from "@kitora/ui/secret-input";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/flows.tsx
function Screen({ slots, title, description, footer, children }) {
	const shownFooter = slots.footer === void 0 ? footer : slots.footer;
	const cls = slots.classNames;
	return /* @__PURE__ */ jsxs(AuthCard.Root, {
		"data-bare": slots.bare ? "" : void 0,
		className: cn(slots.bare && "max-w-none border-0 bg-transparent p-0 shadow-none", slots.className),
		children: [
			slots.logo ? /* @__PURE__ */ jsx(AuthCard.Logo, {
				className: cls?.logo,
				children: slots.logo
			}) : null,
			/* @__PURE__ */ jsxs(AuthCard.Header, {
				className: cls?.header,
				children: [/* @__PURE__ */ jsx(AuthCard.Title, {
					className: cls?.title,
					children: slots.title ?? title
				}), slots.description ?? description ? /* @__PURE__ */ jsx(AuthCard.Description, {
					className: cls?.description,
					children: slots.description ?? description
				}) : null]
			}),
			/* @__PURE__ */ jsx(AuthCard.Body, {
				className: cls?.body,
				children: /* @__PURE__ */ jsx(AuthFieldsHelp, {
					renderHelp: slots.renderHelp,
					helpDisplay: slots.helpDisplay,
					children
				})
			}),
			shownFooter ? /* @__PURE__ */ jsx(AuthCard.Footer, {
				className: cls?.footer,
				children: shownFooter
			}) : null
		]
	});
}
const prevent = (fn) => (e) => {
	e.preventDefault();
	fn();
};
/** The first factors `SignInForm` can offer: a password, or an emailed magic link. */
const SIGN_IN_METHODS = ["password", "magic-link"];
/** The sign-in screen: OAuth buttons, then email with a password or a magic link, and links to reset or sign up. */
function SignInForm({ adapter: adapterProp, providers: providersProp, methods = SIGN_IN_METHODS, method: methodProp, onMethodChange, defaultEmail = "", remember: showRemember = true, onSignedIn, onMfaRequired, onForgotPassword, onSignUp, fields, ...slots }) {
	const adapter = useAuthAdapter(adapterProp);
	const kit = useAuthKit();
	const providers = providersProp ?? kit.providers ?? [];
	const [method, setMethod] = useControllableState({
		value: methodProp,
		defaultValue: methods[0] ?? "password",
		onChange: onMethodChange
	});
	const [email, setEmail] = useState(defaultEmail);
	const [password, setPassword] = useState("");
	const [remember, setRemember] = useState(true);
	const [oauthPending, setOauthPending] = useState(null);
	const [sentTo, setSentTo] = useState(null);
	const cooldown = useCooldown();
	const handle = (outcome) => {
		if (outcome.status === "signed-in") onSignedIn?.(outcome.user);
		else onMfaRequired?.(outcome.challenge, email);
	};
	const passwordAction = useAuthAction(adapter.signInWithPassword);
	const linkAction = useAuthAction(adapter.sendMagicLink);
	const oauthAction = useAuthAction(adapter.signInWithOAuth);
	const action = method === "password" ? passwordAction : linkAction;
	const error = oauthAction.message ?? action.message;
	const submit = async () => {
		if (method === "password") {
			const r = await passwordAction.run({
				email,
				password,
				remember
			});
			if (r?.ok) handle(r.value);
		} else {
			const r = await linkAction.run({ email });
			if (r?.ok) {
				setSentTo(r.value.sentTo);
				cooldown.start(30);
			}
		}
	};
	const oauth = async (p) => {
		setOauthPending(p.id);
		const r = await oauthAction.run({ provider: p.id });
		setOauthPending(null);
		if (r?.ok) handle(r.value);
	};
	const appName = kit.appName;
	if (sentTo) return /* @__PURE__ */ jsxs(Screen, {
		slots: {
			...slots,
			title: void 0,
			description: void 0
		},
		title: "Check your email",
		description: /* @__PURE__ */ jsxs(Fragment, { children: [
			"We sent a sign-in link to ",
			/* @__PURE__ */ jsx("span", {
				className: "font-medium text-foreground",
				children: sentTo
			}),
			". It expires in 15 minutes."
		] }),
		footer: /* @__PURE__ */ jsxs(LinkButton, {
			onClick: () => setSentTo(null),
			children: [/* @__PURE__ */ jsx(ArrowLeft, {
				className: "mr-1 inline size-3",
				"aria-hidden": true
			}), "Use a different email"]
		}),
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "grid place-items-center py-2 text-primary",
				children: /* @__PURE__ */ jsx(MailCheck, {
					className: "size-10",
					strokeWidth: 1.5,
					"aria-hidden": true
				})
			}),
			linkAction.message ? /* @__PURE__ */ jsx(AuthMessage, { children: linkAction.message }) : null,
			/* @__PURE__ */ jsxs("p", {
				className: "text-center text-[12.5px] text-muted-foreground",
				children: [
					"Didn't get it?",
					" ",
					/* @__PURE__ */ jsx(LinkButton, {
						disabled: cooldown.active || linkAction.pending,
						onClick: async () => {
							if ((await linkAction.run({ email: sentTo }))?.ok) cooldown.start(30);
						},
						children: cooldown.active ? `Resend in ${formatCountdown(cooldown.remaining)}` : "Resend link"
					})
				]
			})
		]
	});
	return /* @__PURE__ */ jsxs(Screen, {
		slots,
		title: appName ? `Sign in to ${appName}` : "Sign in",
		description: "Welcome back. Enter your details to continue.",
		footer: onSignUp ? /* @__PURE__ */ jsxs(Fragment, { children: ["Don't have an account? ", /* @__PURE__ */ jsx(LinkButton, {
			onClick: () => onSignUp(email),
			children: "Create one"
		})] }) : null,
		children: [providers.length ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(OAuthButtons, {
			providers,
			onSelect: oauth,
			pending: oauthPending,
			disabled: action.pending
		}), /* @__PURE__ */ jsx(AuthDivider, {})] }) : null, /* @__PURE__ */ jsxs("form", {
			className: "grid gap-3",
			onSubmit: prevent(submit),
			noValidate: false,
			"data-method": method,
			children: [
				error ? /* @__PURE__ */ jsx(AuthMessage, { children: error }) : null,
				/* @__PURE__ */ jsx(AuthField, {
					name: "email",
					...authFieldProps(fields?.email, { label: "Email" }),
					children: /* @__PURE__ */ jsx(AuthInput, {
						type: "email",
						name: "email",
						autoComplete: "username webauthn",
						required: true,
						value: email,
						onChange: (e) => setEmail(e.target.value),
						placeholder: fields?.email?.placeholder ?? "you@company.com"
					})
				}),
				method === "password" ? /* @__PURE__ */ jsx(AuthField, {
					name: "password",
					...authFieldProps(fields?.password, { label: "Password" }),
					aside: onForgotPassword ? /* @__PURE__ */ jsx(LinkButton, {
						className: "text-[12px]",
						onClick: () => onForgotPassword(email),
						children: "Forgot password?"
					}) : null,
					children: /* @__PURE__ */ jsx(AuthPasswordInput, {
						name: "password",
						autoComplete: "current-password",
						required: true,
						value: password,
						onChange: (e) => setPassword(e.target.value),
						placeholder: fields?.password?.placeholder
					})
				}) : null,
				method === "password" && showRemember ? /* @__PURE__ */ jsxs("label", {
					className: "flex items-center gap-2 text-[12.5px] text-muted-foreground",
					children: [/* @__PURE__ */ jsx(Checkbox, {
						checked: remember,
						onCheckedChange: (v) => setRemember(v)
					}), "Keep me signed in"]
				}) : null,
				/* @__PURE__ */ jsx(SubmitButton, {
					pending: action.pending,
					pendingLabel: method === "password" ? "Signing in…" : "Sending…",
					children: method === "password" ? "Sign in" : "Email me a sign-in link"
				}),
				methods.length > 1 ? /* @__PURE__ */ jsx("p", {
					className: "text-center text-[12.5px]",
					children: /* @__PURE__ */ jsx(LinkButton, {
						onClick: () => {
							setMethod(method === "password" ? "magic-link" : "password");
							passwordAction.reset();
							linkAction.reset();
						},
						children: method === "password" ? "Email me a link instead" : "Use a password instead"
					})
				}) : null
			]
		})]
	});
}
/** The sign-up screen: OAuth buttons, then name, email and a new password with meter and checklist, and optional terms. */
function SignUpForm({ adapter: adapterProp, providers: providersProp, defaultEmail = "", policy, estimator, terms, askName = true, onSignedUp, onSignedIn, onSignIn, fields, ...slots }) {
	const adapter = useAuthAdapter(adapterProp);
	const kit = useAuthKit();
	const providers = providersProp ?? kit.providers ?? [];
	const [name, setName] = useState("");
	const [email, setEmail] = useState(defaultEmail);
	const [password, setPassword] = useState("");
	const [agreed, setAgreed] = useState(false);
	const [acceptable, setAcceptable] = useState(false);
	const [touched, setTouched] = useState(false);
	const [oauthPending, setOauthPending] = useState(null);
	const action = useAuthAction(adapter.signUp);
	const oauthAction = useAuthAction(adapter.signInWithOAuth);
	const emailError = action.error?.field === "email" ? action.message : touched && email && !EMAIL_PATTERN.test(email) ? "Enter a valid email address." : null;
	const bannerError = action.error && action.error.field !== "email" ? action.message : oauthAction.message;
	const submit = async () => {
		setTouched(true);
		if (!EMAIL_PATTERN.test(email) || !acceptable || terms && !agreed) return;
		const r = await action.run({
			name: name.trim(),
			email: email.trim(),
			password
		});
		if (r?.ok) onSignedUp?.(r.value);
	};
	return /* @__PURE__ */ jsxs(Screen, {
		slots,
		title: kit.appName ? `Create your ${kit.appName} account` : "Create your account",
		description: "Start in under a minute. No credit card needed.",
		footer: onSignIn ? /* @__PURE__ */ jsxs(Fragment, { children: ["Already have an account? ", /* @__PURE__ */ jsx(LinkButton, {
			onClick: () => onSignIn(email),
			children: "Sign in"
		})] }) : null,
		children: [providers.length ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(OAuthButtons, {
			providers,
			verb: "Sign up with",
			pending: oauthPending,
			onSelect: async (p) => {
				setOauthPending(p.id);
				const r = await oauthAction.run({ provider: p.id });
				setOauthPending(null);
				if (r?.ok && r.value.status === "signed-in") onSignedIn?.(r.value.user);
			}
		}), /* @__PURE__ */ jsx(AuthDivider, {})] }) : null, /* @__PURE__ */ jsxs("form", {
			className: "grid gap-3",
			onSubmit: prevent(submit),
			children: [
				bannerError ? /* @__PURE__ */ jsx(AuthMessage, { children: bannerError }) : null,
				askName ? /* @__PURE__ */ jsx(AuthField, {
					name: "name",
					...authFieldProps(fields?.name, { label: "Full name" }),
					children: /* @__PURE__ */ jsx(AuthInput, {
						name: "name",
						autoComplete: "name",
						required: true,
						value: name,
						onChange: (e) => setName(e.target.value),
						placeholder: fields?.name?.placeholder ?? "Ada Lovelace"
					})
				}) : null,
				/* @__PURE__ */ jsx(AuthField, {
					name: "email",
					...authFieldProps(fields?.email, { label: "Work email" }),
					error: emailError,
					children: /* @__PURE__ */ jsx(AuthInput, {
						type: "email",
						name: "email",
						autoComplete: "email",
						required: true,
						value: email,
						onChange: (e) => setEmail(e.target.value),
						onBlur: () => setTouched(true),
						placeholder: fields?.email?.placeholder ?? "you@company.com"
					})
				}),
				/* @__PURE__ */ jsx(NewPasswordField, {
					...authFieldProps(fields?.password, { label: "Password" }),
					value: password,
					onValueChange: setPassword,
					policy,
					estimator,
					userInputs: [name, email],
					onAcceptableChange: setAcceptable,
					error: touched && password && !acceptable ? "Choose a stronger password." : void 0
				}),
				terms ? /* @__PURE__ */ jsxs("label", {
					className: "flex items-start gap-2 text-[12.5px] text-muted-foreground",
					children: [/* @__PURE__ */ jsx(Checkbox, {
						className: "mt-0.5",
						checked: agreed,
						onCheckedChange: (v) => setAgreed(v),
						"aria-invalid": touched && !agreed ? true : void 0
					}), /* @__PURE__ */ jsx("span", { children: terms })]
				}) : null,
				/* @__PURE__ */ jsx(SubmitButton, {
					pending: action.pending,
					pendingLabel: "Creating account…",
					disabled: touched && (!acceptable || Boolean(terms && !agreed)),
					children: "Create account"
				})
			]
		})]
	});
}
/** The forgot-password screen: asks for the email, sends a reset link, then offers a resend after a cooldown. */
function ForgotPasswordForm({ adapter: adapterProp, defaultEmail = "", onBack, cooldown: cooldownSeconds = 30, fields, ...slots }) {
	const adapter = useAuthAdapter(adapterProp);
	const [email, setEmail] = useState(defaultEmail);
	const [sent, setSent] = useState(false);
	const action = useAuthAction(adapter.requestPasswordReset);
	const cooldown = useCooldown();
	const send = async () => {
		if ((await action.run({ email: email.trim() }))?.ok) {
			setSent(true);
			cooldown.start(cooldownSeconds);
		}
	};
	const back = onBack ? /* @__PURE__ */ jsxs(LinkButton, {
		onClick: onBack,
		children: [/* @__PURE__ */ jsx(ArrowLeft, {
			className: "mr-1 inline size-3",
			"aria-hidden": true
		}), "Back to sign in"]
	}) : null;
	if (sent) return /* @__PURE__ */ jsxs(Screen, {
		slots: {
			...slots,
			title: void 0,
			description: void 0
		},
		title: "Check your email",
		description: /* @__PURE__ */ jsxs(Fragment, { children: [
			"If an account exists for ",
			/* @__PURE__ */ jsx("span", {
				className: "font-medium text-foreground",
				children: email
			}),
			", you'll get a link to reset your password."
		] }),
		footer: back,
		children: [
			action.message ? /* @__PURE__ */ jsx(AuthMessage, { children: action.message }) : null,
			/* @__PURE__ */ jsx(AuthMessage, {
				tone: "info",
				children: "The link expires in 1 hour. Check your spam folder if it doesn't arrive."
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-center text-[12.5px] text-muted-foreground",
				children: /* @__PURE__ */ jsx(LinkButton, {
					disabled: cooldown.active || action.pending,
					onClick: send,
					children: cooldown.active ? `Resend in ${formatCountdown(cooldown.remaining)}` : "Resend email"
				})
			})
		]
	});
	return /* @__PURE__ */ jsx(Screen, {
		slots,
		title: "Reset your password",
		description: "Enter the email you sign in with and we'll send you a reset link.",
		footer: back,
		children: /* @__PURE__ */ jsxs("form", {
			className: "grid gap-3",
			onSubmit: prevent(send),
			children: [
				action.message ? /* @__PURE__ */ jsx(AuthMessage, { children: action.message }) : null,
				/* @__PURE__ */ jsx(AuthField, {
					name: "email",
					...authFieldProps(fields?.email, { label: "Email" }),
					children: /* @__PURE__ */ jsx(AuthInput, {
						type: "email",
						name: "email",
						autoComplete: "email",
						required: true,
						autoFocus: slots.autoFocus ?? true,
						value: email,
						onChange: (e) => setEmail(e.target.value),
						placeholder: fields?.email?.placeholder ?? "you@company.com"
					})
				}),
				/* @__PURE__ */ jsx(SubmitButton, {
					pending: action.pending,
					pendingLabel: "Sending…",
					children: "Send reset link"
				})
			]
		})
	});
}
/** The reset-password screen opened from the emailed link: a new password with meter and checklist, and a confirm field. */
function ResetPasswordForm({ adapter: adapterProp, token, policy, estimator, userInputs, confirm = true, onDone, onRequestNew, fields, ...slots }) {
	const adapter = useAuthAdapter(adapterProp);
	const [password, setPassword] = useState("");
	const [again, setAgain] = useState("");
	const [acceptable, setAcceptable] = useState(false);
	const [touched, setTouched] = useState(false);
	const [done, setDone] = useState(false);
	const action = useAuthAction(adapter.resetPassword);
	const mismatch = confirm && touched && again !== password ? "Passwords don't match." : void 0;
	const submit = async () => {
		setTouched(true);
		if (!acceptable || confirm && again !== password) return;
		if ((await action.run({
			token,
			password
		}))?.ok) setDone(true);
	};
	if (done) return /* @__PURE__ */ jsxs(Screen, {
		slots: {
			...slots,
			title: void 0,
			description: void 0
		},
		title: "Password updated",
		description: "Your password has been changed and other sessions were signed out.",
		children: [/* @__PURE__ */ jsx("div", {
			className: "grid place-items-center py-2 text-emerald-700 dark:text-emerald-400",
			children: /* @__PURE__ */ jsx(ShieldCheck, {
				className: "size-10",
				strokeWidth: 1.5,
				"aria-hidden": true
			})
		}), onDone ? /* @__PURE__ */ jsx(SubmitButton, {
			onClick: onDone,
			type: "button",
			children: "Continue to sign in"
		}) : null]
	});
	return /* @__PURE__ */ jsx(Screen, {
		slots,
		title: "Choose a new password",
		description: "Make it at least 10 characters. You'll use it the next time you sign in.",
		children: /* @__PURE__ */ jsxs("form", {
			className: "grid gap-3",
			onSubmit: prevent(submit),
			children: [
				action.message ? /* @__PURE__ */ jsxs(AuthMessage, { children: [action.message, action.error?.code === "expired" && onRequestNew ? /* @__PURE__ */ jsxs(Fragment, { children: [" ", /* @__PURE__ */ jsx(LinkButton, {
					onClick: onRequestNew,
					children: "Send a new link"
				})] }) : null] }) : null,
				/* @__PURE__ */ jsx(NewPasswordField, {
					...authFieldProps(fields?.password, { label: "New password" }),
					value: password,
					onValueChange: setPassword,
					policy,
					estimator,
					userInputs,
					onAcceptableChange: setAcceptable,
					autoFocus: slots.autoFocus ?? true
				}),
				confirm ? /* @__PURE__ */ jsx(AuthField, {
					name: "confirm",
					...authFieldProps(fields?.confirm, { label: "Confirm password" }),
					error: mismatch,
					children: /* @__PURE__ */ jsx(AuthPasswordInput, {
						name: "confirm-password",
						autoComplete: "new-password",
						required: true,
						value: again,
						onChange: (e) => setAgain(e.target.value),
						capsLockHint: false,
						placeholder: fields?.confirm?.placeholder
					})
				}) : null,
				/* @__PURE__ */ jsx(SubmitButton, {
					pending: action.pending,
					pendingLabel: "Saving…",
					disabled: touched && !acceptable,
					children: "Update password"
				})
			]
		})
	});
}
/** Copy per method; replace through `methodLabels`. */
const MFA_METHOD_COPY = {
	totp: {
		label: "Authenticator app",
		prompt: "Enter the 6-digit code from your authenticator app."
	},
	sms: {
		label: "Text message",
		prompt: "Enter the 6-digit code we texted to"
	},
	email: {
		label: "Email",
		prompt: "Enter the 6-digit code we emailed to"
	},
	backup: {
		label: "Backup code",
		prompt: "Enter one of the backup codes you saved when you turned on two-step verification."
	}
};
const MFA_ICON = {
	totp: Smartphone,
	sms: MessageSquareText,
	email: MailCheck,
	backup: KeyRound
};
/** The second-factor screen: a code from the authenticator app, a text, an email or a backup code, with resend and "trust this device". */
function TwoFactorChallenge({ adapter: adapterProp, challenge, method: methodProp, onMethodChange, autoSubmit = true, trustDevice: offerTrust = true, onVerified, onCancel, fields, ...slots }) {
	const adapter = useAuthAdapter(adapterProp);
	const [method, setMethod] = useControllableState({
		value: methodProp,
		defaultValue: challenge.methods[0] ?? "totp",
		onChange: onMethodChange
	});
	const [code, setCode] = useState("");
	const [trust, setTrust] = useState(false);
	const action = useAuthAction(adapter.verifyMfa);
	const resend = useAuthAction(adapter.resendCode);
	const cooldown = useCooldown();
	const verify = async (value) => {
		const r = await action.run({
			challengeId: challenge.id,
			method,
			code: value,
			trustDevice: trust
		});
		if (r?.ok) onVerified?.(r.value.user);
		else if (r) setCode("");
	};
	const copy = MFA_METHOD_COPY[method];
	const destination = challenge.destinations?.[method];
	const others = challenge.methods.filter((m) => m !== method);
	const switchTo = (m) => {
		setMethod(m);
		setCode("");
		action.reset();
	};
	return /* @__PURE__ */ jsx(Screen, {
		slots,
		title: "Two-step verification",
		description: /* @__PURE__ */ jsxs(Fragment, { children: [
			copy.prompt,
			destination ? /* @__PURE__ */ jsxs("span", {
				className: "font-medium text-foreground",
				children: [" ", destination]
			}) : null,
			destination ? "." : null
		] }),
		footer: onCancel ? /* @__PURE__ */ jsx(LinkButton, {
			onClick: onCancel,
			children: "Cancel and sign out"
		}) : null,
		children: /* @__PURE__ */ jsxs("form", {
			className: "grid gap-3",
			onSubmit: prevent(() => void verify(code)),
			"data-method": method,
			children: [
				action.message ? /* @__PURE__ */ jsx(AuthMessage, { children: action.message }) : null,
				method === "backup" ? /* @__PURE__ */ jsx(AuthField, {
					name: "backupCode",
					...authFieldProps(fields?.backupCode, { label: "Backup code" }),
					children: /* @__PURE__ */ jsx(AuthInput, {
						name: "backup-code",
						...NOT_A_CREDENTIAL_ATTRS,
						...VERBATIM_INPUT_ATTRS,
						className: "font-mono tracking-wider uppercase",
						value: code,
						onChange: (e) => setCode(e.target.value),
						placeholder: fields?.backupCode?.placeholder ?? "XXXXX-XXXXX",
						autoFocus: slots.autoFocus ?? true
					})
				}) : /* @__PURE__ */ jsx("div", {
					className: "flex justify-center py-1",
					children: /* @__PURE__ */ jsx(OtpField, {
						value: code,
						onValueChange: setCode,
						onComplete: autoSubmit ? (v) => void verify(v) : void 0,
						autoFocus: slots.autoFocus ?? true,
						invalid: Boolean(action.error),
						disabled: action.pending,
						label: "Verification code"
					})
				}),
				offerTrust ? /* @__PURE__ */ jsxs("label", {
					className: "flex items-center gap-2 text-[12.5px] text-muted-foreground",
					children: [/* @__PURE__ */ jsx(Checkbox, {
						checked: trust,
						onCheckedChange: (v) => setTrust(v)
					}), "Trust this device for 30 days"]
				}) : null,
				/* @__PURE__ */ jsx(SubmitButton, {
					pending: action.pending,
					pendingLabel: "Verifying…",
					disabled: method === "backup" ? code.trim().length < 8 : code.length < 6,
					children: "Verify"
				}),
				method === "sms" || method === "email" ? /* @__PURE__ */ jsxs("p", {
					className: "text-center text-[12.5px] text-muted-foreground",
					children: [
						"Didn't get a code?",
						" ",
						/* @__PURE__ */ jsx(LinkButton, {
							disabled: cooldown.active || resend.pending,
							onClick: async () => {
								const r = await resend.run({
									purpose: "mfa",
									challengeId: challenge.id,
									method
								});
								if (r?.ok) cooldown.start(r.value.cooldown);
							},
							children: cooldown.active ? `Resend in ${formatCountdown(cooldown.remaining)}` : "Resend"
						})
					]
				}) : null,
				others.length ? /* @__PURE__ */ jsxs("div", {
					className: "grid gap-1 border-t pt-3",
					role: "group",
					"aria-label": "Other ways to verify",
					children: [/* @__PURE__ */ jsx("p", {
						className: "text-[11.5px] font-medium tracking-wide text-muted-foreground uppercase",
						children: "Try another way"
					}), others.map((m) => {
						const Icon = MFA_ICON[m];
						return /* @__PURE__ */ jsxs(Button, {
							variant: "ghost",
							"data-method": m,
							onClick: () => switchTo(m),
							className: "w-full justify-start gap-2 px-2 text-left font-normal",
							children: [
								/* @__PURE__ */ jsx(Icon, {
									className: "size-3.5 text-muted-foreground",
									"aria-hidden": true
								}),
								MFA_METHOD_COPY[m].label,
								challenge.destinations?.[m] ? /* @__PURE__ */ jsx("span", {
									className: "ml-auto text-[12px] text-muted-foreground tabular-nums",
									children: challenge.destinations[m]
								}) : null
							]
						}, m);
					})]
				}) : null
			]
		})
	});
}
/** The verify-email screen: a code field for the emailed code, with a resend after a cooldown. */
function EmailVerification({ adapter: adapterProp, email, mask = false, onVerified, onChangeEmail, initialCooldown = 30, ...slots }) {
	const adapter = useAuthAdapter(adapterProp);
	const [code, setCode] = useState("");
	const [resent, setResent] = useState(false);
	const action = useAuthAction(adapter.verifyEmail);
	const resend = useAuthAction(adapter.resendCode);
	const cooldown = useCooldown(initialCooldown);
	const verify = async (value) => {
		const r = await action.run({ code: value });
		if (r?.ok) onVerified?.();
		else if (r) setCode("");
	};
	return /* @__PURE__ */ jsx(Screen, {
		slots,
		title: "Verify your email",
		description: /* @__PURE__ */ jsxs(Fragment, { children: [
			"We sent a 6-digit code to ",
			/* @__PURE__ */ jsx("span", {
				className: "font-medium text-foreground",
				children: mask ? maskEmail(email) : email
			}),
			". Enter it below to confirm it's you."
		] }),
		footer: onChangeEmail ? /* @__PURE__ */ jsx(LinkButton, {
			onClick: onChangeEmail,
			children: "Wrong address? Change email"
		}) : null,
		children: /* @__PURE__ */ jsxs("form", {
			className: "grid gap-3",
			onSubmit: prevent(() => void verify(code)),
			children: [
				action.message ? /* @__PURE__ */ jsx(AuthMessage, { children: action.message }) : resent ? /* @__PURE__ */ jsx(AuthMessage, {
					tone: "success",
					children: "A new code is on its way."
				}) : null,
				/* @__PURE__ */ jsx("div", {
					className: "flex justify-center py-1",
					children: /* @__PURE__ */ jsx(OtpField, {
						value: code,
						onValueChange: setCode,
						onComplete: (v) => void verify(v),
						autoFocus: slots.autoFocus ?? true,
						invalid: Boolean(action.error),
						disabled: action.pending,
						label: "Verification code"
					})
				}),
				/* @__PURE__ */ jsx(SubmitButton, {
					pending: action.pending,
					pendingLabel: "Verifying…",
					disabled: code.length < 6,
					children: "Verify email"
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "text-center text-[12.5px] text-muted-foreground",
					children: [
						"Didn't get it?",
						" ",
						/* @__PURE__ */ jsx(LinkButton, {
							disabled: cooldown.active || resend.pending,
							onClick: async () => {
								const r = await resend.run({ purpose: "verify-email" });
								if (r?.ok) {
									setResent(true);
									cooldown.start(r.value.cooldown);
								}
							},
							children: cooldown.active ? `Resend in ${formatCountdown(cooldown.remaining)}` : "Resend code"
						})
					]
				})
			]
		})
	});
}
/** Sign in → two-step → done, sign up → verify → done, forgot → sent, on `authFlowReducer`. */
function AuthFlow({ adapter, providers, initial = INITIAL_AUTH_FLOW, state: controlled, onStateChange, logo, terms, className, renderDone }) {
	const [own, dispatchOwn] = useReducer(authFlowReducer, initial);
	const state = controlled ?? own;
	const send = (event) => {
		if (controlled) onStateChange?.(authFlowReducer(controlled, event));
		else {
			dispatchOwn(event);
			onStateChange?.(authFlowReducer(own, event));
		}
	};
	const slots = {
		logo,
		className
	};
	switch (state.view) {
		case "sign-in": return /* @__PURE__ */ jsx(SignInForm, {
			...slots,
			adapter,
			providers,
			defaultEmail: state.email,
			onSignedIn: (user) => send({
				type: "signed-in",
				user
			}),
			onMfaRequired: (challenge, email) => send({
				type: "mfa-required",
				challenge,
				email
			}),
			onForgotPassword: (email) => send({
				type: "go",
				view: "forgot",
				email
			}),
			onSignUp: (email) => send({
				type: "go",
				view: "sign-up",
				email
			})
		}, "sign-in");
		case "sign-up": return /* @__PURE__ */ jsx(SignUpForm, {
			...slots,
			adapter,
			providers,
			defaultEmail: state.email,
			terms,
			onSignedUp: (r) => send({
				type: "signed-up",
				user: r.user,
				verifyEmail: r.verifyEmail
			}),
			onSignedIn: (user) => send({
				type: "signed-in",
				user
			}),
			onSignIn: (email) => send({
				type: "go",
				view: "sign-in",
				email
			})
		}, "sign-up");
		case "forgot": return /* @__PURE__ */ jsx(ForgotPasswordForm, {
			...slots,
			adapter,
			defaultEmail: state.email,
			onBack: () => send({
				type: "go",
				view: "sign-in",
				email: state.email
			})
		}, "forgot");
		case "reset": return /* @__PURE__ */ jsx(ResetPasswordForm, {
			...slots,
			adapter,
			token: state.token,
			onDone: () => send({ type: "password-reset" }),
			onRequestNew: () => send({
				type: "go",
				view: "forgot"
			})
		}, "reset");
		case "mfa": return /* @__PURE__ */ jsx(TwoFactorChallenge, {
			...slots,
			adapter,
			challenge: state.challenge,
			onVerified: (user) => send({
				type: "signed-in",
				user
			}),
			onCancel: () => send({
				type: "go",
				view: "sign-in",
				email: state.email
			})
		}, "mfa");
		case "verify-email": return /* @__PURE__ */ jsx(EmailVerification, {
			...slots,
			adapter,
			email: state.email,
			onVerified: () => send({ type: "email-verified" }),
			onChangeEmail: () => send({
				type: "go",
				view: "sign-up",
				email: state.email
			})
		}, "verify");
		case "done": return renderDone ? /* @__PURE__ */ jsx(Fragment, { children: renderDone(state.user, () => send({ type: "sign-out" })) }) : /* @__PURE__ */ jsx(SignedIn, {
			user: state.user,
			onSignOut: () => send({ type: "sign-out" }),
			className
		});
	}
}
/** The default "you're in" card. */
function SignedIn({ user, onSignOut, className }) {
	return /* @__PURE__ */ jsxs(AuthCard.Root, {
		className,
		"data-signed-in": "",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-3",
			children: [/* @__PURE__ */ jsx("span", {
				className: "grid size-9 place-items-center rounded-full bg-primary/10 text-[13px] font-semibold text-primary",
				"aria-hidden": true,
				children: user.name.slice(0, 1).toUpperCase()
			}), /* @__PURE__ */ jsxs("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ jsxs(TruncatedText, {
					render: /* @__PURE__ */ jsx("p", {}),
					className: "font-medium",
					children: ["Signed in as ", user.name]
				}), /* @__PURE__ */ jsx(TruncatedText, {
					render: /* @__PURE__ */ jsx("p", {}),
					className: "text-[12px] text-muted-foreground",
					children: user.email
				})]
			})]
		}), onSignOut ? /* @__PURE__ */ jsx(SubmitButton, {
			type: "button",
			variant: "outline",
			className: "mt-4",
			onClick: onSignOut,
			children: "Sign out"
		}) : null]
	});
}
//#endregion
export { AuthFlow, EmailVerification, ForgotPasswordForm, MFA_METHOD_COPY, ResetPasswordForm, SIGN_IN_METHODS, SignInForm, SignUpForm, SignedIn, TwoFactorChallenge };
