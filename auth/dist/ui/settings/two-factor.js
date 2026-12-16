"use client";
import { groupSecret } from "../../core/totp.js";
import { BACKUP_CODES_FILENAME, saveBackupCodes } from "../../dom/download.js";
import { useAccountAdapter, useFileSaver } from "../../react/context.js";
import { useControllableState } from "../../react/controllable.js";
import { useAuthAction } from "../../react/use-action.js";
import { useCopy } from "../../react/use-copy.js";
import { AuthField, AuthMessage, LinkButton, SubmitButton } from "../parts.js";
import { AuthPasswordInput } from "../password.js";
import { OtpField } from "../otp.js";
import { QrCode } from "../qr.js";
import { authFieldProps } from "../field-settings.js";
import { InlineConfirm } from "./confirm.js";
import { useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Check, Copy, Download, KeyRound, RefreshCw, ShieldCheck, ShieldOff } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
import { Checkbox } from "@kitora/ui/checkbox";
import { SettingsSection } from "@kitora/shell";
//#region src/ui/settings/two-factor.tsx
/** The codes in a two-column mono grid with Copy, Download and (optionally) Regenerate. */
function BackupCodes({ codes, used = [], fileHeading = "Backup codes", filename = BACKUP_CODES_FILENAME, onRegenerate, regenerating, className, classNames, clipboard, fileSaver: fileSaverProp }) {
	const { copied, copy } = useCopy({ clipboard });
	const fileSaver = useFileSaver(fileSaverProp);
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "backup-codes",
		className: cn("grid gap-2.5", className),
		children: [/* @__PURE__ */ jsx("ol", {
			className: cn("grid grid-cols-2 gap-x-4 gap-y-1 rounded-md border bg-muted/30 px-3 py-2.5 font-mono text-[12.5px] tabular-nums", classNames?.grid),
			"aria-label": "Backup codes",
			children: codes.map((code, i) => {
				const spent = used.includes(code);
				return /* @__PURE__ */ jsxs("li", {
					"data-used": spent ? "" : void 0,
					className: cn("flex gap-2", spent && "text-muted-foreground line-through", classNames?.code),
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "w-4 text-right text-muted-foreground select-none",
							children: i + 1
						}),
						/* @__PURE__ */ jsx("span", { children: code }),
						spent ? /* @__PURE__ */ jsx("span", {
							className: "sr-only",
							children: "(used)"
						}) : null
					]
				}, code);
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: cn("flex flex-wrap items-center gap-1.5", classNames?.actions),
			children: [
				/* @__PURE__ */ jsxs(Button, {
					type: "button",
					size: "sm",
					variant: "outline",
					onClick: () => void copy(codes.join("\n")),
					children: [copied ? /* @__PURE__ */ jsx(Check, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Copy, { "aria-hidden": true }), copied ? "Copied" : "Copy"]
				}),
				/* @__PURE__ */ jsxs(Button, {
					type: "button",
					size: "sm",
					variant: "outline",
					onClick: () => saveBackupCodes(fileSaver, codes, {
						heading: fileHeading,
						filename
					}),
					children: [/* @__PURE__ */ jsx(Download, { "aria-hidden": true }), " Download"]
				}),
				onRegenerate ? /* @__PURE__ */ jsxs(InlineConfirm, {
					className: "ml-auto",
					question: "Old codes stop working.",
					confirmLabel: "Regenerate",
					pending: regenerating,
					onConfirm: onRegenerate,
					children: [/* @__PURE__ */ jsx(RefreshCw, { "aria-hidden": true }), " Regenerate"]
				}) : null
			]
		})]
	});
}
/** The setup flow's steps, in order. */
const TWO_FACTOR_STEPS = [
	"scan",
	"verify",
	"codes",
	"done"
];
const STEP_LABELS = {
	scan: "Scan",
	verify: "Verify",
	codes: "Save codes",
	done: "Done"
};
/** The step dots above the setup flow. */
function SetupSteps({ step, className }) {
	const at = TWO_FACTOR_STEPS.indexOf(step);
	return /* @__PURE__ */ jsx("ol", {
		"data-slot": "setup-steps",
		className: cn("flex items-center gap-2 text-[11.5px]", className),
		children: TWO_FACTOR_STEPS.map((s, i) => /* @__PURE__ */ jsxs("li", {
			"aria-current": i === at ? "step" : void 0,
			className: cn("flex items-center gap-1.5", i <= at ? "text-foreground" : "text-muted-foreground"),
			children: [
				/* @__PURE__ */ jsx("span", {
					className: cn("grid size-4 place-items-center rounded-full border text-[10px] tabular-nums", i < at && "border-primary bg-primary text-primary-foreground", i === at && "border-primary text-primary"),
					children: i < at ? /* @__PURE__ */ jsx(Check, {
						className: "size-2.5",
						"aria-hidden": true
					}) : i + 1
				}),
				STEP_LABELS[s],
				i < TWO_FACTOR_STEPS.length - 1 ? /* @__PURE__ */ jsx("span", {
					className: "h-px w-4 bg-border",
					"aria-hidden": true
				}) : null
			]
		}, s))
	});
}
/** Authenticator-app enrolment: QR + manual key, the first code, then the backup codes. */
function TwoFactorSetup({ adapter, onEnabled, onCancel, className, step: stepProp, onStepChange }) {
	const api = useAccountAdapter(adapter);
	const start = useAuthAction(api.startTotpSetup);
	const confirm = useAuthAction(api.confirmTotpSetup);
	const [enrollment, setEnrollment] = useState(null);
	const [step, setStep] = useControllableState({
		value: stepProp,
		defaultValue: "scan",
		onChange: onStepChange
	});
	const [code, setCode] = useState("");
	const [codes, setCodes] = useState([]);
	const [saved, setSaved] = useState(false);
	const { copied, copy } = useCopy();
	const began = useRef(false);
	const runStart = start.run;
	useEffect(() => {
		if (began.current) return;
		began.current = true;
		runStart(void 0).then((r) => {
			if (r?.ok) setEnrollment(r.value);
		});
	}, [runStart]);
	const verify = async (value) => {
		const r = await confirm.run({ code: value });
		if (r?.ok) {
			setCodes(r.value.backupCodes);
			setStep("codes");
		} else setCode("");
	};
	const submit = (e) => {
		e.preventDefault();
		verify(code);
	};
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "two-factor-setup",
		"data-step": step,
		className: cn("grid gap-4", className),
		children: [
			/* @__PURE__ */ jsx(SetupSteps, { step }),
			step === "scan" ? /* @__PURE__ */ jsxs("div", {
				className: "grid gap-4 sm:grid-cols-[auto_1fr]",
				children: [/* @__PURE__ */ jsx("div", {
					className: "grid size-[176px] place-items-center rounded-lg border bg-white p-1",
					children: enrollment ? /* @__PURE__ */ jsx(QrCode, {
						value: enrollment.uri,
						size: 164,
						label: "QR code for your authenticator app"
					}) : /* @__PURE__ */ jsx("span", { className: "size-[164px] animate-pulse rounded bg-muted" })
				}), /* @__PURE__ */ jsxs("div", {
					className: "grid content-start gap-2.5",
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "text-muted-foreground",
							children: "Scan this code with an authenticator app such as 1Password, Google Authenticator or Authy."
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "grid gap-1",
							children: [/* @__PURE__ */ jsx("span", {
								className: "text-[12px] font-medium",
								children: "Can't scan? Enter this key"
							}), /* @__PURE__ */ jsxs("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ jsx("code", {
									"data-slot": "totp-secret",
									className: "min-w-0 flex-1 rounded-md border bg-muted/40 px-2 py-1 font-mono text-[12px] tracking-wide break-all",
									children: enrollment ? groupSecret(enrollment.secret) : "…"
								}), /* @__PURE__ */ jsx(Button, {
									type: "button",
									size: "icon-sm",
									variant: "outline",
									"aria-label": copied ? "Copied" : "Copy key",
									disabled: !enrollment,
									onClick: () => enrollment && void copy(enrollment.secret),
									children: copied ? /* @__PURE__ */ jsx(Check, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Copy, { "aria-hidden": true })
								})]
							})]
						}),
						start.error ? /* @__PURE__ */ jsx(AuthMessage, { children: start.message }) : null,
						/* @__PURE__ */ jsxs("div", {
							className: "mt-1 flex gap-2",
							children: [/* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "sm",
								disabled: !enrollment,
								onClick: () => setStep("verify"),
								children: "Continue"
							}), onCancel ? /* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "sm",
								variant: "ghost",
								onClick: onCancel,
								children: "Cancel"
							}) : null]
						})
					]
				})]
			}) : null,
			step === "verify" ? /* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "grid gap-3",
				children: [
					/* @__PURE__ */ jsx("p", {
						className: "text-muted-foreground",
						children: "Enter the 6-digit code your app shows for this account."
					}),
					/* @__PURE__ */ jsx(OtpField, {
						value: code,
						onValueChange: setCode,
						onComplete: (v) => void verify(v),
						invalid: Boolean(confirm.error),
						disabled: confirm.pending,
						autoFocus: true,
						label: "Authenticator code"
					}),
					confirm.error ? /* @__PURE__ */ jsx(AuthMessage, { children: confirm.message }) : null,
					/* @__PURE__ */ jsxs("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ jsx(SubmitButton, {
							size: "sm",
							className: "w-auto",
							pending: confirm.pending,
							pendingLabel: "Verifying…",
							disabled: code.length < 6,
							children: "Verify"
						}), /* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "sm",
							variant: "ghost",
							onClick: () => setStep("scan"),
							children: "Back"
						})]
					})
				]
			}) : null,
			step === "codes" ? /* @__PURE__ */ jsxs("div", {
				className: "grid gap-3",
				children: [
					/* @__PURE__ */ jsx(AuthMessage, {
						tone: "info",
						children: "Save these backup codes. Each one signs you in once if you lose your phone. You won't see them again."
					}),
					/* @__PURE__ */ jsx(BackupCodes, { codes }),
					/* @__PURE__ */ jsxs("label", {
						className: "flex items-center gap-2 text-[12.5px]",
						children: [/* @__PURE__ */ jsx(Checkbox, {
							checked: saved,
							onCheckedChange: (v) => setSaved(v)
						}), "I've saved my backup codes"]
					}),
					/* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "sm",
						disabled: !saved,
						onClick: () => {
							setStep("done");
							onEnabled?.(codes);
						},
						children: "Finish"
					}) })
				]
			}) : null,
			step === "done" ? /* @__PURE__ */ jsx(AuthMessage, {
				tone: "success",
				children: "Two-step verification is on. You'll be asked for a code when you sign in on a new device."
			}) : null
		]
	});
}
/** The whole two-step section: off → setup flow → on, with codes and turn off. */
function TwoFactorStatus({ adapter, defaultEnabled = false, enabled: controlled, onEnabledChange, backupCodes, fields, className, children }) {
	const api = useAccountAdapter(adapter);
	const [own, setOwn] = useState(defaultEnabled);
	const enabled = controlled ?? own;
	const setEnabled = (on) => {
		if (controlled === void 0) setOwn(on);
		onEnabledChange?.(on);
	};
	const [mode, setMode] = useState("idle");
	const [codes, setCodes] = useState(backupCodes ?? []);
	const [password, setPassword] = useState("");
	const disable = useAuthAction(api.disableTotp);
	const regen = useAuthAction(api.regenerateBackupCodes);
	const Icon = enabled ? ShieldCheck : ShieldOff;
	const turnOff = async (e) => {
		e.preventDefault();
		if ((await disable.run({ password }))?.ok) {
			setEnabled(false);
			setMode("idle");
			setPassword("");
		}
	};
	return /* @__PURE__ */ jsxs(SettingsSection.Root, {
		className,
		"data-enabled": enabled ? "" : void 0,
		children: [
			/* @__PURE__ */ jsxs(SettingsSection.Header, { children: [/* @__PURE__ */ jsxs("div", {
				className: "flex gap-3",
				children: [/* @__PURE__ */ jsx("span", {
					className: cn("grid size-8 shrink-0 place-items-center rounded-md", enabled ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400" : "bg-muted text-muted-foreground"),
					children: /* @__PURE__ */ jsx(Icon, {
						className: "size-4",
						"aria-hidden": true
					})
				}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs(SettingsSection.Title, {
					className: "flex items-center gap-2",
					children: ["Two-step verification", /* @__PURE__ */ jsx("span", {
						className: cn("rounded-full px-1.5 py-px text-[10.5px] font-medium", enabled ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400" : "bg-muted text-muted-foreground"),
						children: enabled ? "On" : "Off"
					})]
				}), /* @__PURE__ */ jsx(SettingsSection.Description, { children: enabled ? "An authenticator app code is required on new devices." : "Add a second step to sign-in with an authenticator app." })] })]
			}), mode === "idle" ? enabled ? /* @__PURE__ */ jsxs("div", {
				className: "flex shrink-0 gap-1.5",
				children: [/* @__PURE__ */ jsxs(Button, {
					type: "button",
					size: "sm",
					variant: "outline",
					onClick: () => setMode("codes"),
					children: [/* @__PURE__ */ jsx(KeyRound, { "aria-hidden": true }), " Backup codes"]
				}), /* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "sm",
					variant: "outline",
					onClick: () => setMode("disable"),
					children: "Turn off"
				})]
			}) : /* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "sm",
				onClick: () => setMode("setup"),
				children: "Set up"
			}) : null] }),
			children,
			mode === "setup" ? /* @__PURE__ */ jsx(SettingsSection.Body, { children: /* @__PURE__ */ jsx(TwoFactorSetup, {
				adapter: api,
				onCancel: () => setMode("idle"),
				onEnabled: (c) => {
					setCodes(c);
					setEnabled(true);
					setMode("idle");
				}
			}) }) : null,
			mode === "codes" ? /* @__PURE__ */ jsxs(SettingsSection.Body, {
				className: "grid gap-2",
				children: [codes.length ? /* @__PURE__ */ jsx(BackupCodes, {
					codes,
					regenerating: regen.pending,
					onRegenerate: async () => {
						const r = await regen.run(void 0);
						if (r?.ok) setCodes(r.value.backupCodes);
					}
				}) : /* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2 text-muted-foreground",
					children: ["Your codes are hidden after setup.", /* @__PURE__ */ jsx(LinkButton, {
						disabled: regen.pending,
						onClick: async () => {
							const r = await regen.run(void 0);
							if (r?.ok) setCodes(r.value.backupCodes);
						},
						children: "Generate new codes"
					})]
				}), /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "sm",
					variant: "ghost",
					onClick: () => setMode("idle"),
					children: "Close"
				}) })]
			}) : null,
			mode === "disable" ? /* @__PURE__ */ jsx(SettingsSection.Body, { children: /* @__PURE__ */ jsxs("form", {
				onSubmit: turnOff,
				className: "grid max-w-sm gap-3",
				children: [/* @__PURE__ */ jsx(AuthField, {
					name: "password",
					...authFieldProps(fields?.password, { label: "Confirm your password" }),
					error: disable.error ? disable.message : void 0,
					children: /* @__PURE__ */ jsx(AuthPasswordInput, {
						name: "password",
						autoComplete: "current-password",
						autoFocus: true,
						value: password,
						onChange: (e) => setPassword(e.target.value),
						placeholder: fields?.password?.placeholder
					})
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ jsx(SubmitButton, {
						size: "sm",
						variant: "destructive",
						className: "w-auto",
						pending: disable.pending,
						pendingLabel: "Turning off…",
						disabled: !password,
						children: "Turn off two-step"
					}), /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "sm",
						variant: "ghost",
						onClick: () => {
							setMode("idle");
							disable.reset();
						},
						children: "Cancel"
					})]
				})]
			}) }) : null
		]
	});
}
//#endregion
export { BackupCodes, SetupSteps, TWO_FACTOR_STEPS, TwoFactorSetup, TwoFactorStatus };
