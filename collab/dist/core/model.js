//#region src/core/model.ts
/** Presence statuses, in order of freshness. Canonical list. */
const PRESENCE_STATUSES = {
	active: "active",
	idle: "idle",
	away: "away"
};
/** Colour used when a peer publishes something that is not a hex colour. */
const FALLBACK_COLOR = "#64748b";
/** Longest display name kept (a peer could publish a novel). */
const MAX_NAME_LENGTH = 40;
/** Most selected ids kept per peer (a forged state could carry millions). */
const MAX_SELECTION = 500;
/** Longest surface id kept. */
const MAX_SURFACE_LENGTH = 80;
/** A pleasant, distinct palette for {@link colorFor}. Text drawn on these colours should use {@link readableTextOn}: several (amber, lime, cyan) are too light for white at small sizes. */
const PEER_PALETTE = [
	"#e11d48",
	"#2563eb",
	"#059669",
	"#d97706",
	"#7c3aed",
	"#0891b2",
	"#db2777",
	"#4f46e5",
	"#65a30d",
	"#ea580c"
];
const HEX_COLOR = /^#[0-9a-f]{3,8}$/i;
/** Whether `x` is a plain object (not null, not an array). */
const isRecord = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
const isFiniteNumber = (x) => typeof x === "number" && Number.isFinite(x);
const isSurface = (x) => typeof x === "string" && x !== "" && x.length <= 80;
/** A safe colour for CSS: the hex literal itself, else the fallback. */
function safeColor(x) {
	return typeof x === "string" && HEX_COLOR.test(x) ? x : FALLBACK_COLOR;
}
/** A deterministic palette colour for any id (same user, same colour, on every client). */
function colorFor(id) {
	let hash = 0;
	for (let i = 0; i < id.length; i++) hash = hash * 31 + id.charCodeAt(i) | 0;
	return PEER_PALETTE[Math.abs(hash) % PEER_PALETTE.length] ?? "#64748b";
}
/** Light text for dark peer colours. */
const TEXT_ON_DARK = "#ffffff";
/** Dark text for light peer colours (slate 900). */
const TEXT_ON_LIGHT = "#0f172a";
/** WCAG relative luminance of a hex colour (#rgb, #rgba, #rrggbb, #rrggbbaa; alpha ignored), or null for anything else. */
function luminance(color) {
	if (!HEX_COLOR.test(color)) return null;
	const hex = color.slice(1);
	const full = hex.length <= 4 ? Array.from(hex.slice(0, 3), (c) => c + c).join("") : hex.slice(0, 6);
	if (full.length !== 6) return null;
	const channel = (i) => {
		const v = Number.parseInt(full.slice(i, i + 2), 16) / 255;
		return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
	};
	return .2126 * channel(0) + .7152 * channel(2) + .0722 * channel(4);
}
/**
* The text colour (white or slate 900) with the higher WCAG contrast on `background`, so a name tag, avatar
* face or badge stays readable on any colour a peer (or a host's palette) picks. Non-hex input → white.
*/
function readableTextOn(background) {
	const l = luminance(background);
	if (l === null) return TEXT_ON_DARK;
	const dark = luminance("#0f172a") ?? 0;
	const onWhite = 1.05 / (l + .05);
	return (l + .05) / (dark + .05) > onWhite ? TEXT_ON_LIGHT : TEXT_ON_DARK;
}
/** Up to two initials from a display name ("Ada Lovelace" → "AL"). */
function initials(name) {
	return name.trim().split(/\s+/).map((part) => part[0] ?? "").filter(Boolean).slice(0, 2).join("").toUpperCase();
}
function parseUser(x) {
	if (!isRecord(x) || typeof x.id !== "string" || x.id === "" || typeof x.name !== "string" || x.name.trim() === "") return null;
	const avatarUrl = typeof x.avatarUrl === "string" && /^(https:|data:image\/)/.test(x.avatarUrl) ? x.avatarUrl : void 0;
	return {
		id: x.id,
		name: x.name.slice(0, 40),
		color: safeColor(x.color),
		...avatarUrl ? { avatarUrl } : {}
	};
}
function parseCursor(x) {
	return isRecord(x) && isSurface(x.surface) && isFiniteNumber(x.x) && isFiniteNumber(x.y) ? {
		surface: x.surface,
		x: x.x,
		y: x.y
	} : null;
}
function parseSelection(x) {
	if (!isRecord(x) || !isSurface(x.surface) || !Array.isArray(x.ids)) return null;
	const ids = x.ids.filter((id) => typeof id === "string").slice(0, 500);
	return {
		surface: x.surface,
		ids
	};
}
function parseViewport(x) {
	return isRecord(x) && isSurface(x.surface) && isFiniteNumber(x.x) && isFiniteNumber(x.y) && isFiniteNumber(x.zoom) && x.zoom > 0 ? {
		surface: x.surface,
		x: x.x,
		y: x.y,
		zoom: x.zoom
	} : null;
}
function parseStatus(x) {
	return x === PRESENCE_STATUSES.idle || x === PRESENCE_STATUSES.away ? x : PRESENCE_STATUSES.active;
}
/** Parse one wire state; null when it carries no usable user. */
function parsePeer(clientId, state, selfId, parseCustom) {
	if (!isRecord(state)) return null;
	const user = parseUser(state.user);
	if (!user) return null;
	return {
		clientId,
		self: clientId === selfId,
		user,
		status: parseStatus(state.status),
		lastActive: isFiniteNumber(state.lastActive) ? state.lastActive : 0,
		cursor: parseCursor(state.cursor),
		selection: parseSelection(state.selection),
		viewport: parseViewport(state.viewport),
		custom: parseCustom && state.custom !== void 0 ? parseCustom(state.custom) : null
	};
}
/** Self first, then by user name, then client id: a stable order for avatars that does not jump as states update. */
function comparePeers(a, b) {
	if (a.self !== b.self) return a.self ? -1 : 1;
	const byName = a.user.name.localeCompare(b.user.name);
	return byName !== 0 ? byName : a.clientId.localeCompare(b.clientId);
}
/** The peers (self excluded) whose selection on `surface` contains `id`: who is "on" this item. */
function peersSelecting(peers, surface, id) {
	return peers.filter((p) => !p.self && p.selection?.surface === surface && p.selection.ids.includes(id));
}
/** One entry per user (several tabs of one person collapse onto the freshest), for avatar stacks. */
function uniqueUsers(peers) {
	const byUser = /* @__PURE__ */ new Map();
	for (const peer of peers) {
		const seen = byUser.get(peer.user.id);
		if (!seen || peer.self || !seen.self && peer.lastActive > seen.lastActive) byUser.set(peer.user.id, peer);
	}
	return [...byUser.values()].toSorted(comparePeers);
}
//#endregion
export { FALLBACK_COLOR, MAX_NAME_LENGTH, MAX_SELECTION, MAX_SURFACE_LENGTH, PEER_PALETTE, PRESENCE_STATUSES, TEXT_ON_DARK, TEXT_ON_LIGHT, colorFor, comparePeers, initials, isRecord, luminance, parsePeer, peersSelecting, readableTextOn, safeColor, uniqueUsers };
