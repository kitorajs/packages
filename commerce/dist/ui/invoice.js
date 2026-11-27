"use client";
import { formatAddressLine } from "../core/order.js";
import { useCommerceSettings } from "../react/context.js";
import { MoneyText } from "./shared.js";
import { TotalsTable } from "./cart.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { useDefaultTimeZone } from "@kitora/primitives/react";
import { Badge } from "@kitora/ui/badge";
//#region src/ui/invoice.tsx
/** A printable invoice: seller and bill-to blocks, number and dates, the line table and totals, with a paid or due stamp. */
function InvoiceView({ invoice, className, classNames, actions, footer, logo }) {
	const { locale } = useCommerceSettings();
	const timeZone = useDefaultTimeZone();
	const date = (t) => new Date(t).toLocaleDateString(locale, {
		year: "numeric",
		month: "short",
		day: "numeric",
		timeZone
	});
	const paid = invoice.status === "paid";
	return /* @__PURE__ */ jsxs("article", {
		"aria-label": `Invoice ${invoice.number}`,
		"data-status": invoice.status,
		className: cn("relative flex flex-col gap-5 rounded-xl border bg-card p-5 text-[13px] shadow-sm print:border-0 print:shadow-none", className, classNames?.root),
		children: [
			/* @__PURE__ */ jsxs("header", {
				className: cn("flex flex-wrap items-start justify-between gap-4", classNames?.header),
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2.5",
					children: [logo, /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
						className: "text-[15px] font-semibold tracking-tight",
						children: invoice.seller.name
					}), invoice.seller.address.map((l) => /* @__PURE__ */ jsx("p", {
						className: "text-[12px] text-muted-foreground",
						children: l
					}, l))] })]
				}), /* @__PURE__ */ jsxs("div", {
					className: "text-right",
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "text-[11px] font-semibold tracking-wider text-muted-foreground uppercase",
							children: "Invoice"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "font-mono text-[14px] font-semibold",
							children: invoice.number
						}),
						/* @__PURE__ */ jsx(Badge, {
							variant: "secondary",
							className: cn("mt-1 rounded px-1.5 text-[11px] font-semibold tracking-wide uppercase", paid ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400" : "bg-amber-500/15 text-amber-800 dark:text-amber-300"),
							children: paid ? "Paid" : "Due"
						})
					]
				})]
			}),
			/* @__PURE__ */ jsxs("dl", {
				className: cn("grid gap-4 sm:grid-cols-3", classNames?.parties),
				children: [
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
						className: "text-[11px] font-medium text-muted-foreground uppercase",
						children: "Bill to"
					}), invoice.billTo ? /* @__PURE__ */ jsxs("dd", {
						className: "mt-0.5",
						children: [
							/* @__PURE__ */ jsx("p", {
								className: "font-medium",
								children: invoice.billTo.name
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-[12px] text-muted-foreground",
								children: invoice.billTo.email
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-[12px] text-muted-foreground",
								children: formatAddressLine(invoice.billTo)
							})
						]
					}) : /* @__PURE__ */ jsx("dd", {
						className: "mt-0.5 text-muted-foreground",
						children: "—"
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [
						/* @__PURE__ */ jsx("dt", {
							className: "text-[11px] font-medium text-muted-foreground uppercase",
							children: "Issued"
						}),
						/* @__PURE__ */ jsx("dd", {
							className: "mt-0.5 tabular-nums",
							children: date(invoice.issuedAt)
						}),
						/* @__PURE__ */ jsx("dt", {
							className: "mt-2 text-[11px] font-medium text-muted-foreground uppercase",
							children: paid ? "Paid" : "Due"
						}),
						/* @__PURE__ */ jsx("dd", {
							className: "mt-0.5 tabular-nums",
							children: date(invoice.dueAt)
						})
					] }),
					/* @__PURE__ */ jsxs("div", { children: [
						/* @__PURE__ */ jsx("dt", {
							className: "text-[11px] font-medium text-muted-foreground uppercase",
							children: "Order"
						}),
						/* @__PURE__ */ jsx("dd", {
							className: "mt-0.5 font-mono",
							children: invoice.orderNumber
						}),
						invoice.seller.taxId ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("dt", {
							className: "mt-2 text-[11px] font-medium text-muted-foreground uppercase",
							children: "Tax ID"
						}), /* @__PURE__ */ jsx("dd", {
							className: "mt-0.5 font-mono",
							children: invoice.seller.taxId
						})] }) : null
					] })
				]
			}),
			/* @__PURE__ */ jsx("div", {
				tabIndex: 0,
				role: "region",
				"aria-label": "Line items",
				className: "overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
				children: /* @__PURE__ */ jsxs("table", {
					className: cn("w-full min-w-[420px] text-[12px]", classNames?.table),
					children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
						className: "border-b text-left text-[11px] text-muted-foreground uppercase",
						children: [
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "py-1.5 font-medium",
								children: "Description"
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "py-1.5 text-right font-medium",
								children: "Qty"
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "py-1.5 text-right font-medium",
								children: "Unit price"
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "py-1.5 text-right font-medium",
								children: "Amount"
							})
						]
					}) }), /* @__PURE__ */ jsx("tbody", { children: invoice.lines.map((l) => /* @__PURE__ */ jsxs("tr", {
						className: "border-b last:border-b-0",
						children: [
							/* @__PURE__ */ jsx("td", {
								className: "py-1.5",
								children: l.description
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-1.5 text-right tabular-nums",
								children: l.quantity
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-1.5 text-right",
								children: /* @__PURE__ */ jsx(MoneyText, { value: l.unitPrice })
							}),
							/* @__PURE__ */ jsx("td", {
								className: "py-1.5 text-right font-medium",
								children: /* @__PURE__ */ jsx(MoneyText, { value: l.amount })
							})
						]
					}, l.description)) })]
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "flex justify-end",
				children: /* @__PURE__ */ jsx(TotalsTable, {
					totals: invoice.totals,
					couponCode: invoice.couponCode,
					className: cn("w-full max-w-64", classNames?.totals)
				})
			}),
			footer || actions ? /* @__PURE__ */ jsxs("footer", {
				className: cn("flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-[12px] text-muted-foreground", classNames?.footer),
				children: [/* @__PURE__ */ jsx("div", { children: footer }), /* @__PURE__ */ jsx("div", {
					className: "flex gap-2 print:hidden",
					children: actions
				})]
			}) : null
		]
	});
}
//#endregion
export { InvoiceView };
