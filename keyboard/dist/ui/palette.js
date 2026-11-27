"use client";
import { messageText } from "../core/commands.js";
import { useKeyboard } from "../react/provider.js";
import { commandKeys, useKeyboardValue } from "../react/hooks.js";
import { fuzzyMatch } from "./fuzzy.js";
import { memoryRecentStore } from "./recents.js";
import { ProviderKbd } from "./kbd.js";
import { useMemo, useState, useSyncExternalStore } from "react";
import { jsx } from "react/jsx-runtime";
import { Highlight } from "@kitora/ui/highlight";
//#region src/ui/palette.tsx
/** Group headings the palette uses. */
const PALETTE_GROUPS = {
	recent: "Recently used",
	providers: "Go to",
	results: "Results"
};
const RECENT_PREFIX = "recent:";
const PROVIDER_PREFIX = "provider:";
const ITEM_PREFIX = "item:";
const DEFAULT_RECENT_COUNT = 5;
const NO_CATEGORY = "Other";
/** The visible commands with their first key and enablement, in registration order. */
function commandRows(keyboard) {
	return keyboard.commands.list().filter((entry) => keyboard.isVisible(entry.id)).map((entry) => {
		const enabled = keyboard.isEnabled(entry.id);
		return {
			id: entry.id,
			title: messageText(entry.spec.title),
			category: entry.spec.category === void 0 ? NO_CATEGORY : messageText(entry.spec.category),
			keywords: entry.spec.keywords ?? [],
			key: commandKeys(keyboard, entry.id)[0],
			enabled,
			reason: enabled ? void 0 : entry.spec.disabledReason === void 0 ? "Not available here" : messageText(entry.spec.disabledReason)
		};
	});
}
/** Fuzzy score of a command against a query: the title counts most, then keywords, category and id. */
function scoreRow(row, query) {
	const title = fuzzyMatch(query, row.title);
	if (title) return {
		score: title.score + 10,
		indices: title.indices
	};
	const other = fuzzyMatch(query, [
		row.category,
		...row.keywords,
		row.id
	].join(" "));
	return other ? {
		score: other.score,
		indices: []
	} : null;
}
function toItem(row, id, group, indices) {
	return {
		id,
		label: row.title,
		labelContent: /* @__PURE__ */ jsx(Highlight, {
			text: row.title,
			indices
		}),
		...group === void 0 ? {} : { group },
		shortcut: row.key === void 0 ? void 0 : /* @__PURE__ */ jsx(ProviderKbd, { binding: row.key }),
		detail: row.reason,
		disabled: !row.enabled
	};
}
/** "Type a command, or # for Go to issue…" from the providers that have a prefix. */
function rootPlaceholder(providers) {
	const hints = providers.filter((provider) => provider.prefix !== void 0).map((provider) => `${provider.prefix} for ${provider.title}`);
	return hints.length === 0 ? "Type a command…" : `Type a command, or ${hints.join(", ")}`;
}
/** Registry-fed props for the overlay kit's `CommandPalette` (K109). */
function useCommandPalette(options = {}) {
	const keyboard = useKeyboard();
	const { providers = [], recentCount = DEFAULT_RECENT_COUNT, onRan } = options;
	const [ownRecents] = useState(() => memoryRecentStore());
	const recents = options.recents ?? ownRecents;
	const recentIds = useSyncExternalStore(recents.subscribe, recents.list, recents.list);
	const rows = useKeyboardValue(commandRows);
	const [search, setSearch] = useState("");
	const [pageId, setPageId] = useState(null);
	const prefixed = pageId === null ? providers.find((provider) => provider.prefix !== void 0 && search.startsWith(provider.prefix)) : void 0;
	const page = pageId === null ? prefixed ?? null : providers.find((provider) => provider.id === pageId) ?? null;
	const query = prefixed?.prefix !== void 0 ? search.slice(prefixed.prefix.length) : search;
	const { items, providerItems } = useMemo(() => {
		const byId = /* @__PURE__ */ new Map();
		if (page) return {
			items: page.items(query).map((item) => {
				byId.set(`${ITEM_PREFIX}${item.id}`, item);
				const match = fuzzyMatch(query, item.label);
				return {
					id: `${ITEM_PREFIX}${item.id}`,
					label: item.label,
					labelContent: /* @__PURE__ */ jsx(Highlight, {
						text: item.label,
						indices: match?.indices ?? []
					}),
					...item.detail === void 0 ? {} : { detail: item.detail }
				};
			}),
			providerItems: byId
		};
		if (query.trim() === "") {
			const recent = recentIds.map((id) => rows.find((row) => row.id === id)).filter((row) => row !== void 0).slice(0, recentCount).map((row) => toItem(row, `${RECENT_PREFIX}${row.id}`, PALETTE_GROUPS.recent, []));
			const all = rows.toSorted((a, b) => a.category.localeCompare(b.category)).map((row) => toItem(row, row.id, row.category, []));
			const pages = providers.map((provider) => ({
				id: `${PROVIDER_PREFIX}${provider.id}`,
				label: provider.title,
				group: PALETTE_GROUPS.providers,
				...provider.prefix === void 0 ? {} : { shortcut: /* @__PURE__ */ jsx("span", {
					className: "font-mono text-[11px] text-muted-foreground",
					children: provider.prefix
				}) }
			}));
			return {
				items: [
					...recent,
					...all,
					...pages
				],
				providerItems: byId
			};
		}
		const recentRank = new Map(recentIds.map((id, index) => [id, recentIds.length - index]));
		const ranked = rows.map((row) => ({
			row,
			match: scoreRow(row, query)
		})).filter((entry) => entry.match !== null).toSorted((a, b) => b.match.score + (recentRank.get(b.row.id) ?? 0) - (a.match.score + (recentRank.get(a.row.id) ?? 0))).map((entry) => toItem(entry.row, entry.row.id, void 0, entry.match.indices));
		const pages = providers.filter((provider) => fuzzyMatch(query, provider.title) !== null).map((provider) => ({
			id: `${PROVIDER_PREFIX}${provider.id}`,
			label: provider.title,
			group: PALETTE_GROUPS.providers
		}));
		return {
			items: [...ranked, ...pages],
			providerItems: byId
		};
	}, [
		page,
		query,
		recentIds,
		rows,
		providers,
		recentCount
	]);
	const reset = () => {
		setSearch("");
		setPageId(null);
	};
	const onRun = (item) => {
		if (item.id.startsWith(PROVIDER_PREFIX)) {
			setPageId(item.id.slice(9));
			setSearch("");
			return false;
		}
		const provided = providerItems.get(item.id);
		if (provided) {
			provided.run();
			reset();
			return;
		}
		const id = item.id.startsWith(RECENT_PREFIX) ? item.id.slice(7) : item.id;
		recents.push(id);
		reset();
		keyboard.runAs("palette", id).then(() => onRan?.(id));
	};
	const onInputKeyDown = (event) => {
		if (event.key === "Backspace" && search === "" && pageId !== null) {
			event.preventDefault();
			setPageId(null);
		}
	};
	return {
		props: {
			commands: items,
			onRun,
			search,
			onSearchChange: setSearch,
			shouldFilter: false,
			onInputKeyDown,
			breadcrumb: page ? /* @__PURE__ */ jsx("span", {
				className: "inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground",
				"data-kb-palette-page": page.id,
				children: page.title
			}) : null,
			placeholder: page?.placeholder ?? rootPlaceholder(providers)
		},
		reset
	};
}
//#endregion
export { PALETTE_GROUPS, useCommandPalette };
