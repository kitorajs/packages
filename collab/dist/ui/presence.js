"use client";
import { PRESENCE_STATUSES, initials, readableTextOn, uniqueUsers } from "../core/model.js";
import { useOptionalPresenceStore, usePeersIn } from "../react/index.js";
import { Fragment } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { StatusDot } from "@kitora/display";
import { Tooltip, TooltipContent, TooltipTrigger } from "@kitora/ui/tooltip";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/presence.tsx
/** Avatar sizes in px. Canonical list. */
const AVATAR_SIZES = {
	xs: 20,
	sm: 24,
	md: 28
};
/** Initials text size per avatar size, so two letters always fit. */
const FACE_TEXT = {
	xs: "text-[8px]",
	sm: "text-[9px]",
	md: "text-[11px]"
};
/** Human words for each status (tooltips, screen readers). */
const STATUS_LABELS = {
	active: "Active",
	idle: "Idle",
	away: "Away"
};
/**
* Each activity status as one of display's tones, so the dot is display's `StatusDot` and a status
* means the same colour as a badge in that tone. These are activity states (is the peer typing or
* gone quiet), not chat presence, so the dot is display's general `StatusDot` rather than its
* `PresenceDot`, whose spoken words (Online / Away / Do not disturb) would mislabel "idle".
*/
const STATUS_TONES = {
	active: "success",
	idle: "warning",
	away: "neutral"
};
/**
* The status dot alone (also used in lists): display's `StatusDot` parts, decorative, because the
* avatar's name or the row's visible label already says the status. `data-status` stays on the
* outer span for host styling.
*/
function PeerStatusDot({ status, className }) {
	return /* @__PURE__ */ jsx("span", {
		"data-status": status,
		className: cn("inline-flex size-2", className),
		children: /* @__PURE__ */ jsx(StatusDot.Root, {
			tone: STATUS_TONES[status],
			className: "size-full",
			children: /* @__PURE__ */ jsx(StatusDot.Indicator, { className: "size-full rounded-full ring-2 ring-background" })
		})
	});
}
/** The stack's container: a labelled list with overlapping children. */
function PresenceRoot({ label = "People here", className, children, ...rest }) {
	return /* @__PURE__ */ jsx("div", {
		role: "list",
		"aria-label": label,
		className: cn("flex items-center -space-x-1", className),
		...rest,
		children
	});
}
/** One avatar: initials (or image) on the peer's colour, a status dot, a name tooltip. */
function PresenceAvatar({ peer, size = "sm", onSelect, following = false, showStatus = true, statusLabels = STATUS_LABELS, className, style, children }) {
	const px = AVATAR_SIZES[size];
	const name = peer.self ? `${peer.user.name} (you)` : peer.user.name;
	const label = `${name}, ${statusLabels[peer.status]}${following ? ", following" : ""}`;
	const face = /* @__PURE__ */ jsx("span", {
		className: cn("flex size-full items-center justify-center overflow-hidden rounded-full font-semibold tracking-tight select-none", FACE_TEXT[size]),
		style: {
			backgroundColor: peer.user.color,
			color: readableTextOn(peer.user.color)
		},
		children: children ?? (peer.user.avatarUrl ? /* @__PURE__ */ jsx("img", {
			src: peer.user.avatarUrl,
			alt: "",
			className: "size-full object-cover"
		}) : initials(peer.user.name))
	});
	const common = {
		"data-status": peer.status,
		"data-self": peer.self || void 0,
		"data-following": following || void 0,
		className: cn("relative inline-flex shrink-0 rounded-full ring-2 ring-background transition-[transform,opacity] hover:z-50! hover:-translate-y-px focus-visible:z-50! focus-within:z-50! focus-visible:outline-2 focus-visible:outline-ring", peer.status === PRESENCE_STATUSES.away && "opacity-60", following && "outline-2 outline-offset-1", className),
		style: {
			...style,
			width: px,
			height: px,
			outlineColor: following ? peer.user.color : void 0
		}
	};
	const inside = /* @__PURE__ */ jsxs(Fragment$1, { children: [face, showStatus ? /* @__PURE__ */ jsx(PeerStatusDot, {
		status: peer.status,
		className: "absolute -right-0.5 -bottom-0.5 size-2"
	}) : null] });
	const tip = /* @__PURE__ */ jsxs(TooltipContent, {
		side: "bottom",
		className: "px-2 py-1 text-[11px]",
		children: [
			name,
			" · ",
			statusLabels[peer.status],
			onSelect && !peer.self ? following ? " · following" : " · click to follow" : ""
		]
	});
	if (onSelect) return /* @__PURE__ */ jsx("span", {
		role: "listitem",
		...common,
		children: /* @__PURE__ */ jsxs(Tooltip, { children: [/* @__PURE__ */ jsx(TooltipTrigger, {
			render: /* @__PURE__ */ jsx("button", {
				type: "button",
				"aria-label": `${label}. Follow`,
				"aria-pressed": following,
				onClick: () => onSelect(peer),
				className: "relative inline-flex size-full rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
			}),
			children: inside
		}), tip] })
	});
	return /* @__PURE__ */ jsxs(Tooltip, { children: [/* @__PURE__ */ jsx(TooltipTrigger, {
		render: /* @__PURE__ */ jsx("span", {
			role: "listitem",
			"aria-label": label,
			tabIndex: 0,
			...common
		}),
		children: inside
	}), tip] });
}
/** The "+N" chip after the visible avatars. */
function PresenceOverflow({ peers, size = "sm", className }) {
	if (peers.length === 0) return null;
	const px = AVATAR_SIZES[size];
	const names = peers.map((p) => p.user.name).join(", ");
	return /* @__PURE__ */ jsx(IconName, {
		label: names,
		hint: true,
		children: /* @__PURE__ */ jsxs("span", {
			role: "listitem",
			"aria-label": `${peers.length} more: ${names}`,
			className: cn("inline-flex items-center justify-center rounded-full bg-muted text-[10px] font-medium text-muted-foreground tabular-nums ring-2 ring-background", className),
			style: {
				width: px,
				height: px
			},
			children: ["+", peers.length]
		})
	});
}
/** The preset: one avatar per person in the room (tabs collapse), status dots, overflow, click-to-follow. Built only from the parts above. */
function PresenceAvatars({ max = 4, size = "sm", includeSelf = true, onFollow, followingId = null, peers: given, label, statusLabels, renderAvatar, className, classNames }) {
	const live = usePeersIn(useOptionalPresenceStore());
	const peers = uniqueUsers(given ?? live).filter((p) => includeSelf || !p.self);
	const visible = peers.slice(0, max);
	return /* @__PURE__ */ jsxs(PresenceRoot, {
		label,
		"data-count": peers.length,
		className: cn(className, classNames?.root),
		children: [visible.map((peer, i) => {
			const props = {
				peer,
				size,
				statusLabels,
				style: { zIndex: visible.length - i },
				following: peer.clientId === followingId,
				onSelect: onFollow && !peer.self ? onFollow : void 0,
				className: classNames?.avatar
			};
			return /* @__PURE__ */ jsx(Fragment, { children: renderAvatar ? renderAvatar(peer, props) : /* @__PURE__ */ jsx(PresenceAvatar, { ...props }) }, peer.clientId);
		}), /* @__PURE__ */ jsx(PresenceOverflow, {
			peers: peers.slice(max),
			size,
			className: classNames?.overflow
		})]
	});
}
//#endregion
export { AVATAR_SIZES, PeerStatusDot, PresenceAvatar, PresenceAvatars, PresenceOverflow, PresenceRoot, STATUS_LABELS, STATUS_TONES };
