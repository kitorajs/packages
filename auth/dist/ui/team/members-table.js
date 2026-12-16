"use client";
import { errorMessage } from "../../core/errors.js";
import { initials, relativeTime } from "../../core/format.js";
import { memberEditable } from "../../core/roles.js";
import { useAuthKit, useTeamAdapter } from "../../react/context.js";
import { useControllableState } from "../../react/controllable.js";
import { useNow } from "../../react/use-cooldown.js";
import { AuthMessage } from "../parts.js";
import { useEffect, useMemo, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, MoreHorizontal, Search } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { Input } from "@kitora/ui/input";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { Avatar, AvatarFallback, AvatarImage } from "@kitora/ui/avatar";
import { Confirm, EnsureOverlayUi } from "@kitora/overlay";
import { Badge } from "@kitora/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { Select } from "@kitora/collections/ui";
//#region src/ui/team/members-table.tsx
/** Status badge colours; restyle through `data-status`. */
const MEMBER_STATUS_CLASS = {
	active: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
	invited: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
	suspended: "bg-muted text-muted-foreground"
};
const STATUS_LABEL = {
	active: "Active",
	invited: "Invited",
	suspended: "Suspended"
};
/** A small coloured badge for a member's status: Active, Invited or Suspended. */
function MemberStatusBadge({ status, className }) {
	return /* @__PURE__ */ jsx(Badge, {
		"data-slot": "member-status",
		"data-status": status,
		variant: "secondary",
		className: cn("px-1.5 text-[11px]", MEMBER_STATUS_CLASS[status], className),
		children: STATUS_LABEL[status]
	});
}
/** Degrees between successive avatar hues. */
const GOLDEN_ANGLE = 137.508;
/** Initials on a tint picked from the id, or the avatar image. */
function MemberAvatar({ member, className }) {
	const hue = Math.round([...member.id].reduce((h, c) => h * 31 + c.charCodeAt(0), 7) * GOLDEN_ANGLE) % 360;
	return /* @__PURE__ */ jsxs(Avatar, {
		"data-slot": "member-avatar",
		"aria-hidden": true,
		className: cn("size-7", className),
		children: [member.avatarUrl ? /* @__PURE__ */ jsx(AvatarImage, {
			src: member.avatarUrl,
			alt: ""
		}) : null, /* @__PURE__ */ jsx(AvatarFallback, {
			className: "text-[11px] font-semibold text-white",
			style: { background: `oklch(0.5 0.13 ${hue})` },
			children: initials(member.name, member.email)
		})]
	});
}
/** "1 … 4 5 6 … 12" page slots. */
function pageSlots(page, pages) {
	if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
	const out = [1];
	const from = Math.max(2, page - 1);
	const to = Math.min(pages - 1, page + 1);
	if (from > 2) out.push("gap");
	for (let p = from; p <= to; p++) out.push(p);
	if (to < pages - 1) out.push("gap");
	out.push(pages);
	return out;
}
const DEFAULT_PAGE_SIZES = [
	10,
	25,
	50
];
/**
* The page-size options, with the current size added in order when the host's `pageSize` is not one
* of `pageSizes` (the gallery passes 8): the field then shows "8 / page" instead of an empty placeholder.
*/
function pageSizeItems(pageSize, pageSizes) {
	return (pageSizes.includes(pageSize) ? pageSizes : [...pageSizes, pageSize].toSorted((a, b) => a - b)).map((n) => ({
		id: String(n),
		label: `${n} / page`
	}));
}
/** First / prev / numbered pages / next / last, "1–10 of N", page size. */
function MembersPager({ page, pageSize, total, onPageChange, onPageSizeChange, pageSizes = DEFAULT_PAGE_SIZES, className }) {
	const pages = Math.max(1, Math.ceil(total / pageSize));
	const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
	const to = Math.min(total, page * pageSize);
	const nav = (label, target, icon) => /* @__PURE__ */ jsx(Button, {
		size: "icon-xs",
		variant: "ghost",
		"aria-label": label,
		disabled: target < 1 || target > pages || target === page,
		onClick: () => onPageChange(target),
		children: icon
	});
	return /* @__PURE__ */ jsxs("nav", {
		"aria-label": "Members pages",
		"data-slot": "members-pager",
		className: cn("flex flex-wrap items-center gap-1 text-[12px] text-muted-foreground", className),
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "mr-auto whitespace-nowrap tabular-nums",
				children: /* @__PURE__ */ jsxs("bdi", { children: [
					from,
					"–",
					to,
					" of ",
					total
				] })
			}),
			onPageSizeChange ? /* @__PURE__ */ jsx(Select.Root, {
				items: pageSizeItems(pageSize, pageSizes),
				value: String(pageSize),
				onChange: (v) => v !== null && onPageSizeChange(Number(v)),
				"aria-label": "Rows per page",
				children: ({ rows }) => /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Select.Trigger, {
					className: "h-6 min-h-6 w-auto text-[12px]",
					children: [/* @__PURE__ */ jsx(Select.Value, {}), /* @__PURE__ */ jsx(Select.Icon, {})]
				}), /* @__PURE__ */ jsx(Select.Popup, {
					className: "text-[12px]",
					children: /* @__PURE__ */ jsx(Select.Options, { rows })
				})] })
			}) : null,
			nav("First page", 1, /* @__PURE__ */ jsx(ChevronsLeft, {})),
			nav("Previous page", page - 1, /* @__PURE__ */ jsx(ChevronLeft, {})),
			pageSlots(page, pages).map((slot, i) => slot === "gap" ? /* @__PURE__ */ jsx("span", {
				className: "px-1",
				children: "…"
			}, `gap-${i}`) : /* @__PURE__ */ jsx(Button, {
				size: "xs",
				variant: slot === page ? "outline" : "ghost",
				"aria-current": slot === page ? "page" : void 0,
				className: "min-w-6 tabular-nums",
				onClick: () => onPageChange(slot),
				children: slot
			}, slot)),
			nav("Next page", page + 1, /* @__PURE__ */ jsx(ChevronRight, {})),
			nav("Last page", pages, /* @__PURE__ */ jsx(ChevronsRight, {}))
		]
	});
}
/** A compact role select; also used by the invite form. */
function RoleSelect({ roles, value, onValueChange, disabled, label = "Role", className }) {
	return /* @__PURE__ */ jsx(Select.Root, {
		items: roles.map((r) => ({
			id: r.id,
			label: r.name
		})),
		value,
		onChange: (v) => {
			if (v !== null) onValueChange(v);
		},
		disabled,
		placeholder: "Role",
		"aria-label": label,
		children: ({ rows }) => /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Select.Trigger, {
			className: cn("h-7 w-auto min-w-[112px] text-[12.5px]", className),
			children: [/* @__PURE__ */ jsx(Select.Value, {}), /* @__PURE__ */ jsx(Select.Icon, {})]
		}), /* @__PURE__ */ jsx(Select.Popup, {
			className: "text-[12.5px]",
			children: /* @__PURE__ */ jsx(Select.Options, { rows })
		})] })
	});
}
const ALL_ROLES = "__all";
/** One shared empty list, so "nothing loaded yet" keeps the same identity across renders and the filter memo does not recompute every render. */
const NO_MEMBERS = [];
/** The team members list: search and role filter, a role select and row menu per member, and pagination; changes go through the adapter. */
function MembersTable({ roles, members: controlled, onMembersChange, adapter, ownerRoleId = "owner", pageSize: initialPageSize = 10, query: queryProp, onQueryChange, page: pageProp, onPageChange, actions, renderMember, className, classNames }) {
	const team = useTeamAdapter(adapter);
	const { messages } = useAuthKit();
	const now = useNow();
	const [own, setOwn] = useState(null);
	const [query, setQuery] = useControllableState({
		value: queryProp,
		defaultValue: "",
		onChange: onQueryChange
	});
	const [roleFilter, setRoleFilter] = useState(ALL_ROLES);
	const [page, setPage] = useControllableState({
		value: pageProp,
		defaultValue: 1,
		onChange: onPageChange
	});
	const [pageSize, setPageSize] = useState(initialPageSize);
	const [busy, setBusy] = useState(null);
	const [error, setError] = useState(null);
	const [notice, setNotice] = useState(null);
	const [removing, setRemoving] = useState(null);
	const members = controlled ?? own ?? NO_MEMBERS;
	useEffect(() => {
		if (controlled) return;
		let live = true;
		team.listMembers().then((r) => {
			if (live && r.ok) setOwn(r.value);
		});
		return () => {
			live = false;
		};
	}, [controlled, team]);
	const update = (next) => {
		if (!controlled) setOwn(next);
		onMembersChange?.(next);
	};
	const filtered = useMemo(() => {
		const q = query.trim().toLowerCase();
		return members.filter((m) => (roleFilter === ALL_ROLES || m.roleId === roleFilter) && (!q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)));
	}, [
		members,
		query,
		roleFilter
	]);
	const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
	const current = Math.min(page, pages);
	const rows = filtered.slice((current - 1) * pageSize, current * pageSize);
	const changeRole = async (member, roleId) => {
		setBusy(member.id);
		setError(null);
		const r = await team.updateMemberRole({
			memberId: member.id,
			roleId
		});
		setBusy(null);
		if (r.ok) update(members.map((m) => m.id === member.id ? r.value : m));
		else setError(errorMessage(r.error, messages));
	};
	/** Runs inside the overlay's Confirm: a throw keeps the dialog open with the message and Retry. */
	const remove = async (member) => {
		setBusy(member.id);
		const r = await team.removeMember({ memberId: member.id });
		setBusy(null);
		if (!r.ok) throw new Error(errorMessage(r.error, messages));
		update(members.filter((m) => m.id !== member.id));
		setNotice(`${member.name} was removed.`);
	};
	const resend = async (member) => {
		const r = await team.resendInvite({ memberId: member.id });
		if (r.ok) setNotice(`Invite sent again to ${member.email}.`);
		else setError(errorMessage(r.error, messages));
	};
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "members-table",
		className: cn("flex min-w-0 flex-col gap-2 text-[13px]", className),
		children: [
			/* @__PURE__ */ jsxs("div", {
				"data-slot": "members-toolbar",
				className: cn("flex items-center gap-2", classNames?.toolbar),
				children: [
					/* @__PURE__ */ jsxs("label", {
						className: "relative w-full max-w-[260px]",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "sr-only",
								children: "Search members"
							}),
							/* @__PURE__ */ jsx(Search, {
								className: "pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground",
								"aria-hidden": true
							}),
							/* @__PURE__ */ jsx(Input, {
								type: "search",
								value: query,
								onChange: (e) => {
									setQuery(e.target.value);
									setPage(1);
								},
								placeholder: "Search name or email",
								className: "h-7 rounded-md pr-2 pl-7 text-[12.5px] md:text-[12.5px]"
							})
						]
					}),
					/* @__PURE__ */ jsx(RoleSelect, {
						label: "Filter by role",
						roles: [{
							id: ALL_ROLES,
							name: "All roles",
							permissions: []
						}, ...roles],
						value: roleFilter,
						onValueChange: (v) => {
							setRoleFilter(v);
							setPage(1);
						}
					}),
					/* @__PURE__ */ jsxs("span", {
						className: "ml-auto hidden whitespace-nowrap text-[12px] text-muted-foreground tabular-nums sm:inline",
						children: [members.length, " members"]
					}),
					actions
				]
			}),
			error ? /* @__PURE__ */ jsx(AuthMessage, { children: error }) : null,
			notice ? /* @__PURE__ */ jsx(AuthMessage, {
				tone: "success",
				children: notice
			}) : null,
			/* @__PURE__ */ jsx("div", {
				tabIndex: 0,
				role: "region",
				"aria-label": "Members",
				className: "overflow-x-auto rounded-lg border outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
				children: /* @__PURE__ */ jsxs("table", {
					className: cn("w-full min-w-[620px] border-separate border-spacing-0", classNames?.table),
					children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
						className: "text-left text-[11.5px] font-medium tracking-wide text-muted-foreground uppercase",
						children: [
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "border-b bg-muted/40 px-3 py-1.5 font-medium",
								children: "Member"
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "border-b bg-muted/40 px-2 py-1.5 font-medium",
								children: "Status"
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "border-b bg-muted/40 px-2 py-1.5 font-medium",
								children: "Role"
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "border-b bg-muted/40 px-2 py-1.5 font-medium",
								children: "Last active"
							}),
							/* @__PURE__ */ jsx("th", {
								scope: "col",
								className: "w-10 border-b bg-muted/40 px-2 py-1.5",
								children: /* @__PURE__ */ jsx("span", {
									className: "sr-only",
									children: "Actions"
								})
							})
						]
					}) }), /* @__PURE__ */ jsx("tbody", { children: own === null && !controlled ? /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", {
						colSpan: 5,
						className: "px-3 py-6 text-center text-muted-foreground",
						children: "Loading members…"
					}) }) : rows.length === 0 ? /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", {
						colSpan: 5,
						className: "px-3 py-6 text-center text-muted-foreground",
						children: "No members match."
					}) }) : rows.map((m) => {
						const editable = memberEditable(m, members, ownerRoleId);
						return /* @__PURE__ */ jsxs("tr", {
							"data-member": m.id,
							"data-status": m.status,
							"data-busy": busy === m.id ? "" : void 0,
							className: cn("hover:bg-muted/30 data-busy:opacity-60", classNames?.row),
							children: [
								/* @__PURE__ */ jsx("td", {
									className: "border-b px-3 py-1",
									children: renderMember ? renderMember(m) : /* @__PURE__ */ jsxs("div", {
										className: "flex min-w-0 items-center gap-2",
										children: [/* @__PURE__ */ jsx(MemberAvatar, { member: m }), /* @__PURE__ */ jsxs("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ jsxs("div", {
												className: "flex min-w-0 items-center gap-1.5 font-medium",
												children: [/* @__PURE__ */ jsx(TruncatedText, {
													measure: "rest",
													children: m.name
												}), m.you ? /* @__PURE__ */ jsx("span", {
													className: "shrink-0 rounded bg-primary/10 px-1 text-[10.5px] font-semibold text-primary",
													children: "You"
												}) : null]
											}), /* @__PURE__ */ jsx(TruncatedText, {
												measure: "rest",
												render: /* @__PURE__ */ jsx("div", {}),
												className: "text-[12px] text-muted-foreground",
												children: m.email
											})]
										})]
									})
								}),
								/* @__PURE__ */ jsx("td", {
									className: "border-b px-2 py-1",
									children: /* @__PURE__ */ jsx(MemberStatusBadge, { status: m.status })
								}),
								/* @__PURE__ */ jsx("td", {
									className: "border-b px-2 py-1",
									children: /* @__PURE__ */ jsx(RoleSelect, {
										label: `Role for ${m.name}`,
										roles,
										value: m.roleId,
										disabled: !editable || busy === m.id,
										onValueChange: (roleId) => void changeRole(m, roleId)
									})
								}),
								/* @__PURE__ */ jsx("td", {
									className: "border-b px-2 py-1 text-[12px] text-muted-foreground tabular-nums",
									children: m.lastSeenAt ? m.status === "invited" ? `Invited ${relativeTime(m.lastSeenAt, now)}` : relativeTime(m.lastSeenAt, now) : "Never"
								}),
								/* @__PURE__ */ jsx("td", {
									className: "border-b px-2 py-1 text-right",
									children: /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
										render: /* @__PURE__ */ jsx(Button, {
											size: "icon-xs",
											variant: "ghost",
											"aria-label": `Actions for ${m.name}`
										}),
										children: /* @__PURE__ */ jsx(MoreHorizontal, {})
									}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
										align: "end",
										className: "w-44",
										children: [
											/* @__PURE__ */ jsx(DropdownMenuItem, {
												disabled: m.status !== "invited",
												onClick: () => void resend(m),
												className: "text-[12.5px]",
												children: "Resend invite"
											}),
											/* @__PURE__ */ jsx(DropdownMenuItem, {
												onClick: () => void navigator.clipboard?.writeText(m.email),
												className: "text-[12.5px]",
												children: "Copy email"
											}),
											/* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
											/* @__PURE__ */ jsx(DropdownMenuItem, {
												variant: "destructive",
												disabled: !editable,
												onClick: () => setRemoving(m),
												className: "text-[12.5px]",
												children: m.status === "invited" ? "Revoke invite" : "Remove from team"
											})
										]
									})] })
								})
							]
						}, m.id);
					}) })]
				})
			}),
			filtered.length > pageSize || pageSize !== initialPageSize ? /* @__PURE__ */ jsx(MembersPager, {
				page: current,
				pageSize,
				total: filtered.length,
				onPageChange: setPage,
				onPageSizeChange: (n) => {
					setPageSize(n);
					setPage(1);
				},
				className: classNames?.pager
			}) : null,
			/* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(Confirm, {
				open: removing !== null,
				onOpenChange: (open) => {
					if (!open) setRemoving(null);
				},
				destructive: true,
				title: removing?.status === "invited" ? "Revoke this invite?" : `Remove ${removing?.name ?? ""}?`,
				description: removing?.status === "invited" ? `${removing.email} will no longer be able to join.` : "They lose access to this workspace immediately. You can invite them again later.",
				confirmLabel: removing?.status === "invited" ? "Revoke" : "Remove",
				action: async () => {
					if (removing) await remove(removing);
				}
			}) })
		]
	});
}
//#endregion
export { MEMBER_STATUS_CLASS, MemberAvatar, MemberStatusBadge, MembersPager, MembersTable, RoleSelect, pageSizeItems, pageSlots };
