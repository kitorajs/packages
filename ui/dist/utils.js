import * as React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
//#region src/utils.ts
/** Joins class names (strings, arrays, `{ class: condition }` objects) and lets a later Tailwind class win over a clashing earlier one. */
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
/**
* Translates Radix-style `asChild` API to the `render` prop that Base UI's parts and
* `@kitora/primitives` parts both take (same semantics: an element, merged onto).
* Drop into any Trigger/Close wrapper to keep `asChild` syntax working.
*/
function asChildProp(asChild, children) {
	if (asChild && React.isValidElement(children)) return { render: children };
	return { children };
}
/**
* Classes for a popup that animates between the triggers of one popup (`morph` on `PopoverContent`, `TooltipContent`, `HoverCardContent`
* and `DropdownMenuContent`, over the primitives' `Viewport`). The positioner moves and resizes with a transition (`adaptiveOrigin` needs a
* CSS transition on the positioner to apply), and the popup's height follows the size the viewport writes (`--popup-height`) with a
* transition. The popup keeps its own width and duration: a popup that should also animate its width takes `w-(--popup-width,auto)` in
* its `className`. Reduced motion drops the transitions.
*/
const POPUP_MORPH_POSITIONER_CLASS = "h-(--positioner-height) w-(--positioner-width) transition-[top,left,right,bottom,transform,width,height] duration-200 ease-out motion-reduce:transition-none";
/** The popup half of a morphing popup: its height follows `--popup-height` with a transition (see `POPUP_MORPH_POSITIONER_CLASS`). */
const POPUP_MORPH_POPUP_CLASS = "h-(--popup-height,auto) transition-[height] ease-[var(--default-transition-timing-function)] motion-reduce:transition-none";
/**
* The `Viewport` of a morphing popup: the leaving content (`data-previous`, frozen at the size it had) and the entering content
* (`data-current`) slide and fade toward and from where the new trigger is (`data-activation-direction`, read into `--vx` / `--vy`).
*/
const POPUP_VIEWPORT_CLASS = "relative size-full overflow-clip data-[activation-direction~=down]:[--vy:30%] data-[activation-direction~=left]:[--vx:-30%] data-[activation-direction~=right]:[--vx:30%] data-[activation-direction~=up]:[--vy:-30%] *:transition-[translate,opacity] *:duration-200 *:ease-out motion-reduce:*:transition-none *:data-ending-style:opacity-0 *:data-ending-style:[translate:calc(var(--vx,0px)*-1)_calc(var(--vy,0px)*-1)] *:data-previous:top-0 *:data-previous:left-0 *:data-previous:h-(--popup-height) *:data-previous:w-(--popup-width) *:data-starting-style:opacity-0 *:data-starting-style:[translate:var(--vx,0px)_var(--vy,0px)]";
/** An overlay behind an anchored popup (`backdrop` on the popup wrappers): a light dim that fades with the popup. */
const POPUP_BACKDROP_CLASS = "fixed inset-0 z-40 bg-black/10 duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0";
/** The popup of a combobox or an autocomplete: as wide as what it is anchored to, as tall as the room, a search box inside it drawn flat. */
const COMBOBOX_POPUP_CLASS = "group/combobox-content relative flex max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-36 origin-(--transform-origin) flex-col overflow-hidden rounded-[var(--dk-menu-radius,calc(var(--radius)*1.25))] bg-[color:var(--dk-menu-bg,var(--popover))] [backdrop-filter:var(--dk-menu-filter,none)] text-popover-foreground shadow-[shadow:var(--dk-menu-shadow,0_2px_4px_-1px_rgb(0_0_0/0.06),0_4px_8px_-2px_rgb(0_0_0/0.06))] ring-1 ring-foreground/10 duration-100 data-[chips=true]:min-w-(--anchor-width) data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-start-2 data-[side=inline-start]:slide-in-from-end-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:[--tw-enter-scale:var(--dk-motion-scale,0.95)] [--tw-animation-duration:var(--dk-motion-duration)] [--tw-ease:var(--dk-motion-ease)] motion-reduce:[--tw-animation-duration:0ms] data-closed:animate-out data-closed:fade-out-0 data-closed:[--tw-exit-scale:var(--dk-motion-scale,0.95)] *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:w-auto *:data-[slot=input-group]:shrink-0 *:data-[slot=input-group]:border-input/30 *:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:shadow-none";
/** The scrolling list inside a suggestion popup. */
const COMBOBOX_LIST_CLASS = "max-h-80 min-h-0 flex-1 scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0";
/**
* One suggestion: the highlight is `data-highlighted` (the input keeps focus). The padding at the end is the caller's (a check mark, or none).
* On a coarse pointer (a finger) a row is at least 44px tall, the WCAG 2.5.5 / platform touch target; a mouse keeps today's ~28px row.
*/
const COMBOBOX_ITEM_CLASS = "relative flex w-full cursor-default items-center gap-2 rounded-[var(--dk-menu-item-radius,calc(var(--radius)*0.75))] py-1 ps-1.5 text-sm pointer-coarse:min-h-11 outline-hidden select-none data-highlighted:bg-[color:var(--dk-menu-hl-bg,var(--accent))] data-highlighted:text-[color:var(--dk-menu-hl-fg,var(--accent-foreground))] data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
/** A group's heading. */
const COMBOBOX_LABEL_CLASS = "px-2 py-1.5 text-xs text-muted-foreground pointer-coarse:px-3 pointer-coarse:py-2 pointer-coarse:text-sm";
/** The message rows (`Empty`, `Status`): padded only while they hold text. */
const COMBOBOX_MESSAGE_CLASS = "flex w-full justify-center py-2 text-center text-sm text-muted-foreground empty:p-0";
/**
* The read-only look of a field box that carries `data-readonly` (a combobox or autocomplete input group, a select trigger): the muted fill
* of a read-only `Input` (`inputReadOnlyClassName` in input.tsx: the `input` slot's `--dk-input-readonly-bg`, `bg-muted/40` as the
* fallback, the `dark:` copy so it replaces the dark field fill too) and a default cursor, so a value that cannot be changed does not look
* changeable. Variant-scoped, so a box without `data-readonly` renders exactly as before.
*/
const COMBOBOX_READONLY_CLASS = "data-readonly:cursor-default data-readonly:bg-[color:var(--dk-input-readonly-bg,color-mix(in_oklab,var(--muted)_40%,transparent))] dark:data-readonly:bg-[color:var(--dk-input-readonly-bg,color-mix(in_oklab,var(--muted)_40%,transparent))]";
/**
* The primitives' Positioner options that every anchored ui content (`PopoverContent`, `HoverCardContent`, `TooltipContent`,
* `DropdownMenuContent`, `ContextMenuContent`, and `MenubarContent` through the dropdown's) takes as its own props and hands to its
* Positioner untouched: before, only `align` / `side` and their offsets were picked, so these fell into `...props` on the popup and a caller
* had to recompose the parts to keep a popup inside a scroll box, pin it to a scrolling anchor, or place it `fixed`. One list, so the seven
* files cannot drift; `anchor` stays a per-file pick because not every family takes one.
*/
const POSITIONER_PASSTHROUGH_KEYS = [
	"collisionPadding",
	"collisionBoundary",
	"collisionAvoidance",
	"sticky",
	"positionMethod",
	"disableAnchorTracking",
	"arrowPadding"
];
/**
* Splits a content's rest props into the Positioner's options and the popup's own props, so a content spreads the first on its Positioner
* and the second on its Popup. Only keys the caller set are copied: an unset option stays absent and the Positioner keeps its own default.
*/
function splitPositionerProps(props) {
	const positioner = {};
	const rest = { ...props };
	for (const key of POSITIONER_PASSTHROUGH_KEYS) if (key in rest) {
		positioner[key] = rest[key];
		delete rest[key];
	}
	return [positioner, rest];
}
/**
* The arrow of an anchored popup with the popover look (a rotated square in the popup's fill and edge ring, behind the popup so only its
* outer half shows): the dropdown menu's and the context menu's arrow, and now the popover's and the hover card's, one string so the four
* stay alike. Physical insets appear only under `data-[side=left|right]` (a caller who placed the popup on a physical side); the logical
* sides use `start` / `end`.
*/
const POPUP_ARROW_CLASS = "-z-10 size-2.5 rotate-45 rounded-[2px] bg-popover ring-1 ring-foreground/10 data-[side=bottom]:-top-1 data-[side=inline-end]:top-1/2! data-[side=inline-end]:-start-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-end-1 data-[side=inline-start]:-translate-y-1/2 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-1";
/**
* Every step's button (current, reachable or not reached yet): one rounded box around the circle and the title, Button's focus-visible ring,
* and the default cursor. A reachable step adds {@link STEP_TRIGGER_REACHABLE_CLASS}. The title inside carries `data-step-title`.
*/
const STEP_TRIGGER_CLASS = "-mx-1.5 -my-1 px-1.5 py-1 rounded-[var(--dk-list-radius,5px)] cursor-default outline-none transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:cursor-default";
/**
* A step a person can open (not the current one, not one they cannot reach yet): the pointer cursor, the list slot's hover fill under the
* circle and the title, and the title (`[data-step-title]`) in the foreground colour and underlined on hover. Merge it after
* {@link STEP_TRIGGER_CLASS} with `cn`.
*/
const STEP_TRIGGER_REACHABLE_CLASS = "cursor-pointer hover:bg-[color:var(--dk-list-hover,color-mix(in_oklab,var(--accent)_60%,transparent))] hover:[&_[data-step-title]]:text-foreground hover:[&_[data-step-title]]:underline hover:[&_[data-step-title]]:underline-offset-2";
//#endregion
export { COMBOBOX_ITEM_CLASS, COMBOBOX_LABEL_CLASS, COMBOBOX_LIST_CLASS, COMBOBOX_MESSAGE_CLASS, COMBOBOX_POPUP_CLASS, COMBOBOX_READONLY_CLASS, POPUP_ARROW_CLASS, POPUP_BACKDROP_CLASS, POPUP_MORPH_POPUP_CLASS, POPUP_MORPH_POSITIONER_CLASS, POPUP_VIEWPORT_CLASS, POSITIONER_PASSTHROUGH_KEYS, STEP_TRIGGER_CLASS, STEP_TRIGGER_REACHABLE_CLASS, asChildProp, cn, splitPositionerProps };
