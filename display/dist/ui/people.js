"use client";
import { initials, splitOverflow } from "../core/people.js";
import { useDisplayAdapters } from "../react/adapters.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { Avatar, AvatarFallback, AvatarImage } from "@kitora/ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@kitora/ui/tooltip";
//#region src/ui/people.tsx
/** The avatar sizes, smallest first. */
const AVATAR_SIZES = [
	"xs",
	"sm",
	"md",
	"lg",
	"xl"
];
const SIZE = {
	xs: {
		box: "size-5",
		text: "text-[9px]",
		dot: "size-1.5"
	},
	sm: {
		box: "size-6",
		text: "text-[10px]",
		dot: "size-2"
	},
	md: {
		box: "size-8",
		text: "text-[12px]",
		dot: "size-2.5"
	},
	lg: {
		box: "size-10",
		text: "text-[14px]",
		dot: "size-3"
	},
	xl: {
		box: "size-14",
		text: "text-[18px]",
		dot: "size-3.5"
	}
};
const PRESENCE_CLASS = {
	online: "bg-emerald-500",
	away: "bg-amber-400",
	busy: "bg-rose-500",
	offline: "bg-background ring-[1.5px] ring-inset ring-muted-foreground/60"
};
const PRESENCE_LABEL = {
	online: "Online",
	away: "Away",
	busy: "Do not disturb",
	offline: "Offline"
};
/** An avatar: the image, or initials on a stable colour when there is none, with an optional presence dot and ring. */
function PersonAvatar({ name, src, presence, size = "md", shape = "circle", ring = false, ringColor, className }) {
	const s = SIZE[size];
	const colors = useDisplayAdapters().avatarPalette.colorsFor(name);
	const radius = shape === "circle" ? "rounded-full after:rounded-full" : "rounded-md after:rounded-md";
	return /* @__PURE__ */ jsxs("span", {
		className: cn("relative inline-flex shrink-0", className),
		"data-person": name,
		"data-size": size,
		children: [/* @__PURE__ */ jsxs(Avatar, {
			className: cn(s.box, radius, "after:border-0", (ring || ringColor) && "ring-2", !ringColor && "ring-background"),
			style: ringColor ? { "--tw-ring-color": ringColor } : void 0,
			"data-ring-color": ringColor,
			children: [src ? /* @__PURE__ */ jsx(AvatarImage, {
				src,
				alt: name,
				className: shape === "square" ? "rounded-md" : "rounded-full"
			}) : null, /* @__PURE__ */ jsx(AvatarFallback, {
				className: cn(s.text, "font-semibold", shape === "square" ? "rounded-md" : "rounded-full"),
				style: {
					backgroundColor: colors.background,
					color: colors.foreground
				},
				"aria-label": name,
				children: initials(name)
			})]
		}), presence ? /* @__PURE__ */ jsx(PresenceDot, {
			presence,
			className: cn("absolute -end-px -bottom-px", s.dot)
		}) : null]
	});
}
/** A presence dot with its spoken label. */
function PresenceDot({ presence, className }) {
	return /* @__PURE__ */ jsx(IconName, {
		label: PRESENCE_LABEL[presence],
		hint: true,
		children: /* @__PURE__ */ jsx("span", {
			className: cn("inline-block size-2 rounded-full ring-2 ring-background", PRESENCE_CLASS[presence], className),
			role: "img",
			"aria-label": PRESENCE_LABEL[presence],
			"data-presence": presence
		})
	});
}
const OVERLAP = {
	xs: "-ms-1",
	sm: "-ms-1",
	md: "-ms-2",
	lg: "-ms-2.5",
	xl: "-ms-3"
};
/** Overlapping avatars with a `+N` chip whose tooltip lists the rest. */
function AvatarStack({ people, max = 4, size = "sm", tooltips = true, presence = false, ringByColor = false, after, className }) {
	const { visible, hidden } = splitOverflow(people, max);
	const s = SIZE[size];
	const { avatarPalette } = useDisplayAdapters();
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex items-center", className),
		role: "group",
		"aria-label": `${people.length} ${people.length === 1 ? "person" : "people"}`,
		children: [
			visible.map((person, i) => {
				const shown = presence ? person : {
					name: person.name,
					src: person.src
				};
				const ringColor = ringByColor ? person.color ?? avatarPalette.colorsFor(person.name).background : void 0;
				const avatar = /* @__PURE__ */ jsx(PersonAvatar, {
					...shown,
					size,
					ring: true,
					ringColor,
					className: i > 0 ? OVERLAP[size] : void 0
				});
				return tooltips ? /* @__PURE__ */ jsxs(Tooltip, { children: [/* @__PURE__ */ jsx(TooltipTrigger, {
					render: /* @__PURE__ */ jsx("span", {
						className: cn("inline-flex rounded-full focus-visible:outline-2 focus-visible:outline-ring", i > 0 && OVERLAP[size]),
						tabIndex: 0
					}),
					children: /* @__PURE__ */ jsx(PersonAvatar, {
						...shown,
						size,
						ring: true,
						ringColor
					})
				}), /* @__PURE__ */ jsx(TooltipContent, { children: person.name })] }, `${person.name}-${i}`) : /* @__PURE__ */ jsx("span", { children: avatar }, `${person.name}-${i}`);
			}),
			hidden.length > 0 ? /* @__PURE__ */ jsxs(Tooltip, { children: [/* @__PURE__ */ jsxs(TooltipTrigger, {
				render: /* @__PURE__ */ jsx("span", {
					tabIndex: 0,
					className: cn("relative inline-flex items-center justify-center rounded-full bg-muted font-medium text-muted-foreground ring-2 ring-background tabular-nums", s.box, s.text, OVERLAP[size]),
					"aria-label": `${hidden.length} more: ${hidden.map((p) => p.name).join(", ")}`
				}),
				children: ["+", hidden.length]
			}), /* @__PURE__ */ jsx(TooltipContent, { children: /* @__PURE__ */ jsx("span", {
				className: "block max-w-56",
				children: hidden.map((p) => p.name).join(", ")
			}) })] }) : null,
			after ? /* @__PURE__ */ jsx("span", {
				className: "ms-2",
				children: after
			}) : null
		]
	});
}
/** Avatar + name + secondary line, for lists and hover cards. */
function PersonLabel({ person, secondary, size = "sm", className }) {
	return /* @__PURE__ */ jsxs("span", {
		className: cn("inline-flex min-w-0 items-center gap-2", className),
		children: [/* @__PURE__ */ jsx(PersonAvatar, {
			...person,
			size
		}), /* @__PURE__ */ jsxs("span", {
			className: "min-w-0 leading-tight",
			children: [/* @__PURE__ */ jsx(TruncatedText, {
				className: "block font-medium",
				children: person.name
			}), secondary ? /* @__PURE__ */ jsx(TruncatedText, {
				className: "block text-[11.5px] text-muted-foreground",
				children: secondary
			}) : null]
		})]
	});
}
/** Avatar size and the two text sizes per `PersonCard` size. */
const PERSON_CARD_SIZE = {
	sm: {
		avatar: "sm",
		name: "text-[13px]",
		secondary: "text-[11px]"
	},
	md: {
		avatar: "md",
		name: "text-[13px]",
		secondary: "text-[12px]"
	},
	lg: {
		avatar: "lg",
		name: "text-[15px]",
		secondary: "text-[13px]"
	}
};
/**
* A full-width person row: `PersonAvatar` (initials fallback, presence dot),
* name and a secondary line, an optional trailing slot. With `onClick` the
* whole row is one button, so it works in pickers and team lists by keyboard.
*/
function PersonCard({ person, secondary, size = "md", trailing, onClick, className }) {
	const s = PERSON_CARD_SIZE[size];
	const body = /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(PersonAvatar, {
			...person,
			size: s.avatar
		}),
		/* @__PURE__ */ jsxs("span", {
			className: "min-w-0 flex-1 leading-tight",
			children: [/* @__PURE__ */ jsx(TruncatedText, {
				className: cn("block font-medium text-foreground", s.name),
				children: person.name
			}), secondary ? /* @__PURE__ */ jsx(TruncatedText, {
				className: cn("block text-muted-foreground", s.secondary),
				children: secondary
			}) : null]
		}),
		trailing ? /* @__PURE__ */ jsx("span", {
			className: "shrink-0",
			children: trailing
		}) : null
	] });
	const base = "flex w-full min-w-0 items-center gap-3 rounded-md text-start";
	return onClick ? /* @__PURE__ */ jsx("button", {
		type: "button",
		onClick,
		"data-person-card": person.name,
		className: cn(base, "transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring", className),
		children: body
	}) : /* @__PURE__ */ jsx("div", {
		"data-person-card": person.name,
		className: cn(base, className),
		children: body
	});
}
//#endregion
export { AVATAR_SIZES, AvatarStack, PersonAvatar, PersonCard, PersonLabel, PresenceDot };
