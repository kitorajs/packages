"use client";
import { useId } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Bell, Check, GitBranch, Plus, Search, Settings2, TriangleAlert } from "lucide-react";
import { Badge } from "@kitora/ui/badge";
import { Button } from "@kitora/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@kitora/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@kitora/ui/card";
import { Checkbox } from "@kitora/ui/checkbox";
import { Input } from "@kitora/ui/input";
import { Label } from "@kitora/ui/label";
import { Progress } from "@kitora/ui/progress";
import { Slider } from "@kitora/ui/slider";
import { Switch } from "@kitora/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@kitora/ui/tabs";
//#region src/ui/sampler.tsx
const ROWS = [
	{
		id: "API-412",
		title: "Rate limit headers on 429",
		state: "In review",
		tone: "default"
	},
	{
		id: "API-398",
		title: "Rotate signing keys",
		state: "Blocked",
		tone: "destructive"
	},
	{
		id: "WEB-221",
		title: "Settings page density",
		state: "Done",
		tone: "secondary"
	}
];
/** The kit components a theme touches, in one compact card grid. */
function ThemeSampler({ className }) {
	const id = useId();
	const branchId = `${id}-branch`;
	const trafficId = `${id}-traffic`;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "theme-sampler",
		className: cn("grid gap-3 p-3 text-[13px] lg:grid-cols-2", className),
		children: [/* @__PURE__ */ jsxs(Card, {
			size: "sm",
			className: "gap-3",
			children: [/* @__PURE__ */ jsxs(CardHeader, { children: [/* @__PURE__ */ jsx(CardTitle, {
				className: "text-[13px]",
				children: "Deploy settings"
			}), /* @__PURE__ */ jsx(CardDescription, {
				className: "text-[12px]",
				children: "Production · eu-west-1"
			})] }), /* @__PURE__ */ jsxs(CardContent, {
				className: "grid gap-2.5",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "grid gap-1",
						children: [/* @__PURE__ */ jsx(Label, {
							htmlFor: branchId,
							className: "text-[12px]",
							children: "Branch"
						}), /* @__PURE__ */ jsxs("div", {
							className: "relative",
							children: [/* @__PURE__ */ jsx(GitBranch, { className: "pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ jsx(Input, {
								id: branchId,
								defaultValue: "main",
								className: "h-7 pl-7 text-[13px]"
							})]
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "flex items-center justify-between gap-2 text-[12.5px]",
						children: ["Auto-deploy on push", /* @__PURE__ */ jsx(Switch, { defaultChecked: true })]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "flex items-center gap-2 text-[12.5px]",
						children: [/* @__PURE__ */ jsx(Checkbox, { defaultChecked: true }), " Run smoke tests first"]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "grid gap-1",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex justify-between text-[12px] text-muted-foreground",
							children: [/* @__PURE__ */ jsx("span", {
								id: trafficId,
								children: "Traffic shift"
							}), /* @__PURE__ */ jsx("span", {
								className: "tabular-nums",
								children: "40%"
							})]
						}), /* @__PURE__ */ jsx(Slider, {
							defaultValue: [40],
							"aria-labelledby": trafficId
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-wrap gap-1.5 pt-1",
						children: [
							/* @__PURE__ */ jsxs(Button, {
								size: "sm",
								children: [/* @__PURE__ */ jsx(Check, {}), " Deploy"]
							}),
							/* @__PURE__ */ jsx(Button, {
								size: "sm",
								variant: "outline",
								children: "Preview"
							}),
							/* @__PURE__ */ jsxs(Button, {
								size: "sm",
								variant: "soft",
								children: [/* @__PURE__ */ jsx(Plus, {}), " Env var"]
							}),
							/* @__PURE__ */ jsx(Button, {
								size: "sm",
								variant: "destructive-soft",
								children: "Roll back"
							})
						]
					})
				]
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: "grid content-start gap-3",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-1.5 rounded-lg border bg-card p-1.5",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "relative flex-1",
							children: [/* @__PURE__ */ jsx(Search, { className: "pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ jsx(Input, {
								placeholder: "Search issues…",
								"aria-label": "Search issues",
								className: "h-7 border-0 bg-muted/60 pl-7 text-[13px] shadow-none"
							})]
						}),
						/* @__PURE__ */ jsx(Button, {
							size: "icon-sm",
							variant: "ghost",
							"aria-label": "Notifications",
							children: /* @__PURE__ */ jsx(Bell, {})
						}),
						/* @__PURE__ */ jsx(Button, {
							size: "icon-sm",
							variant: "ghost",
							"aria-label": "Settings",
							children: /* @__PURE__ */ jsx(Settings2, {})
						})
					]
				}),
				/* @__PURE__ */ jsxs(Tabs, {
					defaultValue: "open",
					children: [
						/* @__PURE__ */ jsxs(TabsList, {
							className: "h-7",
							children: [
								/* @__PURE__ */ jsxs(TabsTrigger, {
									value: "open",
									className: "text-[12px]",
									children: ["Open ", /* @__PURE__ */ jsx(Badge, {
										variant: "secondary",
										className: "h-4 px-1 text-[10px]",
										children: "12"
									})]
								}),
								/* @__PURE__ */ jsx(TabsTrigger, {
									value: "mine",
									className: "text-[12px]",
									children: "Mine"
								}),
								/* @__PURE__ */ jsx(TabsTrigger, {
									value: "done",
									className: "text-[12px]",
									children: "Done"
								})
							]
						}),
						/* @__PURE__ */ jsx(TabsContent, {
							value: "open",
							className: "rounded-lg border bg-card",
							children: /* @__PURE__ */ jsx("table", {
								className: "w-full text-[12.5px]",
								children: /* @__PURE__ */ jsx("tbody", { children: ROWS.map((r) => /* @__PURE__ */ jsxs("tr", {
									className: "border-b last:border-b-0 hover:bg-muted/50",
									children: [
										/* @__PURE__ */ jsx("td", {
											className: "py-1.5 pr-2 pl-2.5 font-mono text-[11.5px] text-muted-foreground tabular-nums",
											children: r.id
										}),
										/* @__PURE__ */ jsx("td", {
											className: "py-1.5 pr-2",
											children: r.title
										}),
										/* @__PURE__ */ jsx("td", {
											className: "py-1.5 pr-2.5 text-right",
											children: /* @__PURE__ */ jsx(Badge, {
												variant: r.tone,
												children: r.state
											})
										})
									]
								}, r.id)) })
							})
						}),
						/* @__PURE__ */ jsx(TabsContent, {
							value: "mine",
							className: "rounded-lg border bg-card p-3 text-muted-foreground",
							children: "Nothing assigned to you."
						}),
						/* @__PURE__ */ jsx(TabsContent, {
							value: "done",
							className: "rounded-lg border bg-card p-3 text-muted-foreground",
							children: "31 closed this week."
						})
					]
				}),
				/* @__PURE__ */ jsxs(Alert, {
					variant: "destructive",
					className: "py-2",
					children: [
						/* @__PURE__ */ jsx(TriangleAlert, {}),
						/* @__PURE__ */ jsx(AlertTitle, {
							className: "text-[13px]",
							children: "Signing key expires in 3 days"
						}),
						/* @__PURE__ */ jsxs(AlertDescription, {
							className: "text-[12px]",
							children: ["Rotate it before Friday or webhooks will fail. ", /* @__PURE__ */ jsx("a", {
								href: "#rotate",
								className: "font-medium text-primary underline-offset-2 hover:underline",
								children: "Rotate now"
							})]
						})
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "grid gap-1 rounded-lg border bg-card p-2.5",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex justify-between text-[12px]",
						children: [/* @__PURE__ */ jsx("span", {
							className: "font-medium",
							children: "Build minutes"
						}), /* @__PURE__ */ jsx("span", {
							className: "text-muted-foreground tabular-nums",
							children: "1,240 / 2,000"
						})]
					}), /* @__PURE__ */ jsx(Progress, {
						value: 62,
						"aria-label": "Build minutes used"
					})]
				})
			]
		})]
	});
}
//#endregion
export { ThemeSampler };
