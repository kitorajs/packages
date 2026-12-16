"use client";
import { FILE_KINDS } from "../core/validate.js";
import { EMPTY_SELECTION, MEDIA_SORT_KEYS, childFolders, folderPath, folderSubtree, paginate, queryMedia, select } from "../core/media.js";
import { downloadUrl } from "../dom/download.js";
import { useControllableState } from "../react/use-controllable.js";
import { useUploadFormatters } from "../react/format-context.js";
import { useDropzone } from "../react/use-dropzone.js";
import { FileKindIcon } from "./file-icon.js";
import { CARD_SURFACE, TILE_FRAME } from "./surfaces.js";
import { MediaPreviewDialog } from "./media-viewer.js";
import { Pager } from "./pager.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ArrowDownAZ, ArrowUpAZ, Check, ChevronRight, CloudUpload, Download, Folder, FolderInput, FolderOpen, FolderPlus, Grid2x2, Library, List, Search, Trash2, X } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { Button } from "@kitora/ui/button";
import { TruncatedText } from "@kitora/ui/truncate";
import { ToggleGroup, ToggleGroupItem } from "@kitora/ui/toggle-group";
import { Confirm, EnsureOverlayUi } from "@kitora/overlay";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { gridColumnsOf, gridIndex, gridMove, listIndex, listMove, useRoving } from "@kitora/keyboard/roving";
//#region src/ui/media-library.tsx
/** Every layout the library offers, in toggle order. */
const MEDIA_VIEWS = ["grid", "list"];
/** Narrows a toggle value (a string, or nothing when the pressed item is pressed again) to a view. */
function isMediaView(value) {
	return MEDIA_VIEWS.some((v) => v === value);
}
const PAGE_SIZES = [
	12,
	24,
	48,
	96
];
const SORT_LABEL = {
	name: "Name",
	createdAt: "Date added",
	size: "Size",
	kind: "Type"
};
const KIND_LABEL = {
	image: "Images",
	video: "Videos",
	audio: "Audio",
	pdf: "PDFs",
	archive: "Archives",
	text: "Text",
	other: "Other"
};
const dateFormat = /* @__PURE__ */ new Intl.DateTimeFormat(void 0, {
	month: "short",
	day: "numeric",
	year: "numeric"
});
/** A file manager for the host's media. */
function MediaLibrary(props) {
	const { items, folders = [], onUpload, onDelete, onMove, onCreateFolder, onPick, accept, uploads, defaultPageSize = 24, className, classNames = {}, rootLabel = "Library" } = props;
	const format = useUploadFormatters();
	const [folderId, setFolderId] = useControllableState({
		value: props.folderId,
		defaultValue: props.defaultFolderId ?? null,
		onChange: props.onFolderChange
	});
	const [search, setSearch] = useState("");
	const [kinds, setKinds] = useState([]);
	const [sort, setSort] = useState({
		key: "createdAt",
		direction: "desc"
	});
	const [view, setView] = useControllableState({
		value: props.view,
		defaultValue: props.defaultView ?? "grid",
		onChange: props.onViewChange
	});
	const [pageNo, setPageNo] = useState(1);
	const [pageSize, setPageSize] = useState(defaultPageSize);
	const [selection, setSelection] = useControllableState({
		value: props.selection,
		defaultValue: props.defaultSelection ?? EMPTY_SELECTION,
		onChange: props.onSelectionChange
	});
	const [focusIndex, setFocusIndex] = useState(0);
	const [preview, setPreview] = useState();
	const [confirmDelete, setConfirmDelete] = useState(false);
	const [newFolder, setNewFolder] = useState();
	const searchRef = useRef(null);
	const listRef = useRef(null);
	const rows = useMemo(() => queryMedia(items, {
		folderId,
		search,
		kinds,
		sort
	}), [
		items,
		folderId,
		search,
		kinds,
		sort
	]);
	const page = paginate(rows, pageNo, pageSize);
	const order = useMemo(() => page.rows.map((r) => r.id), [page.rows]);
	const subfolders = search ? [] : childFolders(folders, folderId);
	const crumbs = folderPath(folders, folderId);
	const selected = items.filter((it) => selection.ids.has(it.id));
	const viewKey = JSON.stringify([
		folderId,
		search,
		kinds,
		pageNo,
		pageSize
	]);
	const lastViewKey = useRef(viewKey);
	useEffect(() => {
		if (lastViewKey.current === viewKey) return;
		lastViewKey.current = viewKey;
		setSelection(EMPTY_SELECTION);
		setFocusIndex(0);
	}, [viewKey, setSelection]);
	useEffect(() => {
		setSelection((s) => {
			const live = new Set([...s.ids].filter((id) => items.some((it) => it.id === id)));
			return live.size === s.ids.size ? s : {
				ids: live,
				anchor: s.anchor
			};
		});
	}, [items, setSelection]);
	const counts = useMemo(() => {
		const map = /* @__PURE__ */ new Map();
		for (const it of items) map.set(it.folderId, (map.get(it.folderId) ?? 0) + 1);
		return map;
	}, [items]);
	const deepCount = (id) => [...folderSubtree(folders, id)].reduce((n, fid) => n + (counts.get(fid) ?? 0), 0);
	const zone = useDropzone({
		accept,
		onDrop: (accepted) => accepted.length > 0 ? onUpload?.(accepted, folderId) : void 0,
		disabled: !onUpload,
		paste: "zone"
	});
	const openFolder = (id) => {
		setFolderId(id);
		setSearch("");
		setPageNo(1);
	};
	const onItemClick = (event, item, index) => {
		setFocusIndex(index);
		setSelection((s) => select(s, item.id, order, {
			toggle: event.metaKey || event.ctrlKey,
			range: event.shiftKey
		}));
	};
	const onListClick = (event) => {
		const option = event.target instanceof Element ? event.target.closest("[role=option][data-index]") : null;
		if (!option) return;
		const index = Number(option.dataset.index);
		const item = Number.isInteger(index) ? page.rows[index] : void 0;
		if (item) onItemClick(event, item, index);
	};
	const { ref: rovingRef, roving } = useRoving({
		layout: view === "grid" ? "grid" : "list",
		columns: "auto",
		flow: true,
		onActiveChange: setFocusIndex,
		onActivate: (index) => {
			const item = page.rows[index];
			if (item) setPreview(item);
		}
	});
	const listRefs = (el) => {
		listRef.current = el;
		rovingRef(el);
	};
	/** Shift+arrow, Shift+Home / End: the index the same key would reach without Shift, or null. */
	const extendTarget = (key) => {
		const el = listRef.current;
		if (!el) return null;
		if (view === "grid") {
			const move = gridMove({ key });
			return move === null ? null : gridIndex(move, focusIndex, {
				count: order.length,
				columns: gridColumnsOf(el),
				flow: true
			});
		}
		const move = listMove({ key });
		return move === null ? null : listIndex(move, focusIndex, { count: order.length });
	};
	const onListKeyDown = (event) => {
		const mod = event.metaKey || event.ctrlKey;
		if (event.shiftKey && !mod && !event.altKey) {
			const to = extendTarget(event.key);
			const id = to === null ? void 0 : order[to];
			if (to !== null && id !== void 0) {
				event.preventDefault();
				roving?.setActive(to, { focus: true });
				setSelection((s) => select(s.anchor ? s : {
					ids: s.ids,
					anchor: order[focusIndex]
				}, id, order, { range: true }));
				return;
			}
		}
		switch (event.key) {
			case " ": {
				const id = order[focusIndex];
				if (id) setSelection((s) => select(s, id, order, { toggle: true }));
				break;
			}
			case "a":
				if (!mod) return;
				setSelection({
					ids: new Set(order),
					anchor: order[0]
				});
				break;
			case "Escape":
				if (selection.ids.size === 0) return;
				setSelection(EMPTY_SELECTION);
				break;
			case "Delete":
			case "Backspace":
				if (!onDelete || selection.ids.size === 0) return;
				setConfirmDelete(true);
				break;
			default: return;
		}
		event.preventDefault();
	};
	const download = (list) => {
		for (const it of list) {
			if (!it.url) continue;
			downloadUrl(it.url, it.name);
		}
	};
	const createFolder = () => {
		const name = newFolder?.trim();
		if (name) onCreateFolder?.(name, folderId);
		setNewFolder(void 0);
	};
	const empty = page.total === 0 && subfolders.length === 0;
	return /* @__PURE__ */ jsxs("div", {
		"data-view": view,
		"data-selecting": selection.ids.size > 0 || void 0,
		className: cn("flex h-full min-h-0 overflow-hidden text-[13px] text-card-foreground", CARD_SURFACE, className, classNames.root),
		children: [
			/* @__PURE__ */ jsxs("nav", {
				"aria-label": "Folders",
				className: cn("hidden w-48 shrink-0 flex-col border-e bg-surface-1/40 sm:flex", classNames.folders),
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex h-9 items-center gap-1 border-b px-2",
					children: [/* @__PURE__ */ jsx("span", {
						className: "text-[12px] font-semibold tracking-wide text-muted-foreground uppercase",
						children: "Folders"
					}), onCreateFolder ? /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "icon-xs",
						variant: "ghost",
						className: "ms-auto",
						"aria-label": "New folder",
						onClick: () => setNewFolder(""),
						children: /* @__PURE__ */ jsx(FolderPlus, {})
					}) : null]
				}), /* @__PURE__ */ jsxs("ul", {
					role: "tree",
					"aria-label": "Folders",
					className: "flex-1 overflow-y-auto p-1",
					children: [
						/* @__PURE__ */ jsx(FolderRow, {
							label: rootLabel,
							icon: /* @__PURE__ */ jsx(Library, { className: "size-3.5" }),
							active: folderId === null && !search,
							count: counts.get(null) ?? 0,
							depth: 0,
							onClick: () => openFolder(null)
						}),
						/* @__PURE__ */ jsx(FolderTree, {
							folders,
							parentId: null,
							depth: 1,
							current: search ? void 0 : folderId,
							onOpen: openFolder,
							count: deepCount
						}),
						newFolder !== void 0 ? /* @__PURE__ */ jsx("li", {
							className: "px-1 py-0.5",
							children: /* @__PURE__ */ jsx("input", {
								autoFocus: true,
								"aria-label": "Folder name",
								value: newFolder,
								placeholder: "Folder name",
								onChange: (e) => setNewFolder(e.currentTarget.value),
								onBlur: createFolder,
								onKeyDown: (e) => {
									if (e.key === "Enter") createFolder();
									if (e.key === "Escape") setNewFolder(void 0);
								},
								className: "h-7 w-full rounded-md border bg-background px-2 text-[13px] outline-none focus:ring-2 focus:ring-ring/40"
							})
						}) : null
					]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				ref: zone.rootRef,
				className: "relative flex min-w-0 flex-1 flex-col",
				children: [
					/* @__PURE__ */ jsx("input", {
						...zone.getInputProps(),
						ref: zone.inputRef
					}),
					selection.ids.size > 0 ? /* @__PURE__ */ jsxs("div", {
						className: cn("flex min-h-9 shrink-0 flex-wrap items-center gap-1 border-b bg-primary/[0.06] px-2 py-1", classNames.toolbar),
						role: "toolbar",
						"aria-label": "Selection actions",
						children: [
							/* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "icon-xs",
								variant: "ghost",
								"aria-label": "Clear selection (Esc)",
								onClick: () => setSelection(EMPTY_SELECTION),
								children: /* @__PURE__ */ jsx(X, {})
							}),
							/* @__PURE__ */ jsx("span", {
								className: "font-medium tabular-nums",
								children: /* @__PURE__ */ jsxs("bdi", { children: [selection.ids.size, " selected"] })
							}),
							/* @__PURE__ */ jsxs("span", {
								className: "text-[12px] text-muted-foreground tabular-nums",
								children: ["· ", /* @__PURE__ */ jsx("bdi", { children: format.bytes(selected.reduce((n, it) => n + it.size, 0)) })]
							}),
							selection.ids.size < order.length ? /* @__PURE__ */ jsxs(Button, {
								type: "button",
								size: "xs",
								variant: "ghost",
								onClick: () => setSelection({
									ids: new Set(order),
									anchor: order[0]
								}),
								children: ["Select all ", order.length]
							}) : null,
							/* @__PURE__ */ jsxs("div", {
								className: "ms-auto flex items-center gap-1",
								children: [
									onMove ? /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsxs(DropdownMenuTrigger, {
										render: /* @__PURE__ */ jsx(Button, {
											type: "button",
											size: "xs",
											variant: "ghost"
										}),
										children: [/* @__PURE__ */ jsx(FolderInput, {}), " Move to"]
									}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
										align: "end",
										className: "w-48",
										children: [/* @__PURE__ */ jsxs(DropdownMenuItem, {
											onClick: () => onMove([...selection.ids], null),
											children: [
												/* @__PURE__ */ jsx(Library, {}),
												" ",
												rootLabel
											]
										}), folders.map((f) => /* @__PURE__ */ jsxs(DropdownMenuItem, {
											onClick: () => onMove([...selection.ids], f.id),
											style: { paddingInlineStart: 8 + (folderPath(folders, f.id).length - 1) * 12 },
											children: [
												/* @__PURE__ */ jsx(Folder, {}),
												" ",
												f.name
											]
										}, f.id))]
									})] }) : null,
									/* @__PURE__ */ jsxs(Button, {
										type: "button",
										size: "xs",
										variant: "ghost",
										onClick: () => download(selected),
										children: [/* @__PURE__ */ jsx(Download, {}), " Download"]
									}),
									onDelete ? /* @__PURE__ */ jsxs(Button, {
										type: "button",
										size: "xs",
										variant: "ghost",
										className: "text-destructive hover:text-destructive",
										onClick: () => setConfirmDelete(true),
										children: [/* @__PURE__ */ jsx(Trash2, {}), " Delete"]
									}) : null,
									onPick ? /* @__PURE__ */ jsxs(Button, {
										type: "button",
										size: "xs",
										onClick: () => onPick(selected),
										children: ["Insert ", selection.ids.size]
									}) : null
								]
							})
						]
					}) : /* @__PURE__ */ jsxs("div", {
						className: cn("flex min-h-9 shrink-0 flex-wrap items-center gap-1.5 border-b px-2 py-1", classNames.toolbar),
						children: [/* @__PURE__ */ jsx("nav", {
							"aria-label": "Breadcrumb",
							className: "flex min-w-0 items-center gap-0.5 text-[13px]",
							children: search ? /* @__PURE__ */ jsxs(TruncatedText, {
								className: "text-muted-foreground",
								children: [
									"Results for “",
									search,
									"”"
								]
							}) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "xs",
								variant: "ghost",
								onClick: () => openFolder(null),
								className: cn("min-w-0 px-1 text-[13px]", crumbs.length === 0 ? "font-semibold" : "font-normal text-muted-foreground"),
								children: /* @__PURE__ */ jsx(TruncatedText, { children: rootLabel })
							}), crumbs.map((f, i) => /* @__PURE__ */ jsxs("span", {
								className: "flex min-w-0 items-center gap-0.5",
								children: [/* @__PURE__ */ jsx(ChevronRight, {
									className: "size-3 shrink-0 text-muted-foreground rtl:rotate-180",
									"aria-hidden": true
								}), /* @__PURE__ */ jsx(Button, {
									type: "button",
									size: "xs",
									variant: "ghost",
									onClick: () => openFolder(f.id),
									"aria-current": i === crumbs.length - 1 ? "page" : void 0,
									className: cn("min-w-0 px-1 text-[13px]", i === crumbs.length - 1 ? "font-semibold" : "font-normal text-muted-foreground"),
									children: /* @__PURE__ */ jsx(TruncatedText, { children: f.name })
								})]
							}, f.id))] })
						}), /* @__PURE__ */ jsxs("div", {
							className: "ms-auto flex flex-wrap items-center justify-end gap-1",
							children: [
								/* @__PURE__ */ jsxs("label", {
									className: "relative flex items-center",
									children: [/* @__PURE__ */ jsx(Search, {
										className: "pointer-events-none absolute start-2 size-3.5 text-muted-foreground",
										"aria-hidden": true
									}), /* @__PURE__ */ jsx("input", {
										ref: searchRef,
										type: "search",
										"aria-label": "Search files",
										placeholder: "Search",
										value: search,
										onChange: (e) => {
											setSearch(e.currentTarget.value);
											setPageNo(1);
										},
										onKeyDown: (e) => {
											if (e.key === "Escape") setSearch("");
										},
										className: "h-7 w-28 rounded-md border bg-background pe-2 ps-7 text-[13px] outline-none focus:ring-2 focus:ring-ring/40 sm:w-40 sm:focus:w-44"
									})]
								}),
								/* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
									render: /* @__PURE__ */ jsx(Button, {
										type: "button",
										size: "xs",
										variant: kinds.length > 0 ? "secondary" : "ghost"
									}),
									children: kinds.length > 0 ? `Type · ${kinds.length}` : "Type"
								}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
									align: "end",
									className: "w-40",
									children: [
										/* @__PURE__ */ jsx(DropdownMenuLabel, { children: "Show" }),
										FILE_KINDS.map((k) => /* @__PURE__ */ jsx(DropdownMenuCheckboxItem, {
											checked: kinds.includes(k),
											onCheckedChange: (on) => {
												setKinds((ks) => on ? [...ks, k] : ks.filter((x) => x !== k));
												setPageNo(1);
											},
											children: KIND_LABEL[k]
										}, k)),
										kinds.length > 0 ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(DropdownMenuSeparator, {}), /* @__PURE__ */ jsx(DropdownMenuItem, {
											onClick: () => setKinds([]),
											children: "Clear filter"
										})] }) : null
									]
								})] }),
								/* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsxs(DropdownMenuTrigger, {
									render: /* @__PURE__ */ jsx(Button, {
										type: "button",
										size: "xs",
										variant: "ghost",
										"aria-label": `Sort by ${SORT_LABEL[sort.key]}, ${sort.direction === "asc" ? "ascending" : "descending"}`
									}),
									children: [
										sort.direction === "asc" ? /* @__PURE__ */ jsx(ArrowUpAZ, {}) : /* @__PURE__ */ jsx(ArrowDownAZ, {}),
										" ",
										SORT_LABEL[sort.key]
									]
								}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
									align: "end",
									className: "w-40",
									children: [
										/* @__PURE__ */ jsx(DropdownMenuLabel, { children: "Sort by" }),
										/* @__PURE__ */ jsx(DropdownMenuRadioGroup, {
											value: sort.key,
											onValueChange: (key) => {
												const next = MEDIA_SORT_KEYS.find((k) => k === key);
												if (next) setSort((s) => ({
													...s,
													key: next
												}));
											},
											children: MEDIA_SORT_KEYS.map((k) => /* @__PURE__ */ jsx(DropdownMenuRadioItem, {
												value: k,
												children: SORT_LABEL[k]
											}, k))
										}),
										/* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
										/* @__PURE__ */ jsxs(DropdownMenuRadioGroup, {
											value: sort.direction,
											onValueChange: (d) => setSort((s) => ({
												...s,
												direction: d === "asc" ? "asc" : "desc"
											})),
											children: [/* @__PURE__ */ jsx(DropdownMenuRadioItem, {
												value: "asc",
												children: "Ascending"
											}), /* @__PURE__ */ jsx(DropdownMenuRadioItem, {
												value: "desc",
												children: "Descending"
											})]
										})
									]
								})] }),
								/* @__PURE__ */ jsx(ToggleGroup, {
									"aria-label": "View",
									size: "sm",
									variant: "outline",
									value: [view],
									onValueChange: (next) => isMediaView(next[0]) ? setView(next[0]) : void 0,
									children: MEDIA_VIEWS.map((v) => /* @__PURE__ */ jsx(ToggleGroupItem, {
										value: v,
										"aria-label": v === "grid" ? "Grid view" : "List view",
										className: "h-7 min-w-7 px-0",
										children: v === "grid" ? /* @__PURE__ */ jsx(Grid2x2, { className: "size-3.5" }) : /* @__PURE__ */ jsx(List, { className: "size-3.5" })
									}, v))
								}),
								onUpload ? /* @__PURE__ */ jsxs(Button, {
									type: "button",
									size: "xs",
									onClick: zone.open,
									children: [/* @__PURE__ */ jsx(CloudUpload, {}), " Upload"]
								}) : null
							]
						})]
					}),
					uploads,
					/* @__PURE__ */ jsxs("div", {
						className: "min-h-0 flex-1 overflow-y-auto",
						children: [subfolders.length > 0 ? /* @__PURE__ */ jsx("div", {
							className: "grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-1.5 px-2 pt-2",
							children: subfolders.map((f) => /* @__PURE__ */ jsxs("button", {
								type: "button",
								onDoubleClick: () => openFolder(f.id),
								onClick: () => openFolder(f.id),
								className: "flex h-9 items-center gap-2 rounded-md border bg-background px-2 text-start hover:bg-muted",
								children: [
									/* @__PURE__ */ jsx(Folder, {
										className: "size-4 shrink-0 fill-amber-400/30 text-amber-500",
										"aria-hidden": true
									}),
									/* @__PURE__ */ jsx(TruncatedText, {
										measure: "rest",
										className: "font-medium",
										children: f.name
									}),
									/* @__PURE__ */ jsx("span", {
										className: "ms-auto text-[12px] text-muted-foreground tabular-nums",
										children: deepCount(f.id)
									})
								]
							}, f.id))
						}) : null, empty ? /* @__PURE__ */ jsx("div", {
							className: "grid h-full min-h-48 place-items-center p-6 text-center text-muted-foreground",
							children: /* @__PURE__ */ jsxs("div", {
								className: "flex flex-col items-center gap-2",
								children: [
									/* @__PURE__ */ jsx(FolderOpen, {
										className: "size-8 text-muted-foreground/60",
										"aria-hidden": true
									}),
									/* @__PURE__ */ jsx("div", {
										className: "font-medium text-foreground",
										children: search || kinds.length > 0 ? "No files match" : "This folder is empty"
									}),
									search || kinds.length > 0 ? /* @__PURE__ */ jsx(Button, {
										type: "button",
										size: "xs",
										variant: "outline",
										onClick: () => {
											setSearch("");
											setKinds([]);
										},
										children: "Clear search and filters"
									}) : onUpload ? /* @__PURE__ */ jsx("span", { children: "Drop files here or use Upload." }) : null
								]
							})
						}) : view === "grid" ? /* @__PURE__ */ jsx("div", {
							ref: listRefs,
							role: "listbox",
							tabIndex: -1,
							"aria-label": "Files",
							"aria-multiselectable": true,
							onKeyDown: onListKeyDown,
							onClick: onListClick,
							className: cn("grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-2 p-2", classNames.items),
							children: page.rows.map((item, i) => /* @__PURE__ */ jsxs("div", {
								role: "option",
								tabIndex: -1,
								"aria-selected": selection.ids.has(item.id),
								"data-index": i,
								"data-roving-item": "",
								"data-roving-label": item.name,
								onDoubleClick: () => setPreview(item),
								onFocus: () => setFocusIndex(i),
								className: cn("group relative flex cursor-default flex-col overflow-hidden bg-background outline-none hover:border-border-strong focus-visible:ring-2 focus-visible:ring-ring aria-selected:border-primary aria-selected:ring-1 aria-selected:ring-primary", TILE_FRAME),
								children: [/* @__PURE__ */ jsxs("div", {
									className: "relative aspect-[4/3] bg-muted/50",
									children: [
										item.thumbUrl ? /* @__PURE__ */ jsx("img", {
											src: item.thumbUrl,
											alt: "",
											loading: "lazy",
											draggable: false,
											className: "size-full object-cover"
										}) : /* @__PURE__ */ jsx("div", {
											className: "grid size-full place-items-center",
											children: /* @__PURE__ */ jsx(FileKindIcon, {
												kind: item.kind,
												className: "size-10 [&_svg]:size-5"
											})
										}),
										item.duration !== void 0 ? /* @__PURE__ */ jsx("span", {
											className: "absolute end-1 bottom-1 rounded bg-black/70 px-1 text-[11px] text-white tabular-nums",
											children: format.duration(item.duration)
										}) : null,
										/* @__PURE__ */ jsx("span", {
											"aria-hidden": true,
											className: cn("absolute top-1.5 start-1.5 grid size-4 place-items-center rounded border bg-background/90 text-primary-foreground shadow-sm transition-opacity", selection.ids.has(item.id) ? "border-primary bg-primary opacity-100" : "opacity-0 group-hover:opacity-100"),
											children: selection.ids.has(item.id) ? /* @__PURE__ */ jsx(Check, { className: "size-3" }) : null
										})
									]
								}), /* @__PURE__ */ jsxs("div", {
									className: "min-w-0 px-2 py-1",
									children: [/* @__PURE__ */ jsx(TruncatedText, {
										render: /* @__PURE__ */ jsx("div", {}),
										className: "text-[12px] font-medium",
										children: item.name
									}), /* @__PURE__ */ jsx("div", {
										className: "text-[11px] text-muted-foreground tabular-nums",
										children: /* @__PURE__ */ jsx("bdi", { children: format.bytes(item.size) })
									})]
								})]
							}, item.id))
						}) : /* @__PURE__ */ jsxs("div", {
							ref: listRefs,
							role: "listbox",
							tabIndex: -1,
							"aria-label": "Files",
							"aria-multiselectable": true,
							onKeyDown: onListKeyDown,
							onClick: onListClick,
							className: cn("p-1", classNames.items),
							children: [/* @__PURE__ */ jsxs("div", {
								"aria-hidden": true,
								className: "grid grid-cols-[20px_minmax(0,1fr)_80px_80px_110px] gap-2 px-2 py-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase",
								children: [
									/* @__PURE__ */ jsx("span", {}),
									/* @__PURE__ */ jsx("span", { children: "Name" }),
									/* @__PURE__ */ jsx("span", { children: "Type" }),
									/* @__PURE__ */ jsx("span", {
										className: "text-end",
										children: "Size"
									}),
									/* @__PURE__ */ jsx("span", {
										className: "text-end",
										children: "Added"
									})
								]
							}), page.rows.map((item, i) => /* @__PURE__ */ jsxs("div", {
								role: "option",
								tabIndex: -1,
								"aria-selected": selection.ids.has(item.id),
								"data-index": i,
								"data-roving-item": "",
								"data-roving-label": item.name,
								onDoubleClick: () => setPreview(item),
								onFocus: () => setFocusIndex(i),
								className: "grid cursor-default grid-cols-[20px_minmax(0,1fr)_80px_80px_110px] items-center gap-2 rounded-md px-2 py-1 outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring aria-selected:bg-primary/10",
								children: [
									/* @__PURE__ */ jsx("span", {
										"aria-hidden": true,
										className: cn("grid size-3.5 place-items-center rounded-[3px] border", selection.ids.has(item.id) && "border-primary bg-primary text-primary-foreground"),
										children: selection.ids.has(item.id) ? /* @__PURE__ */ jsx(Check, { className: "size-2.5" }) : null
									}),
									/* @__PURE__ */ jsxs("span", {
										className: "flex min-w-0 items-center gap-2",
										children: [item.thumbUrl ? /* @__PURE__ */ jsx("img", {
											src: item.thumbUrl,
											alt: "",
											loading: "lazy",
											className: "size-6 shrink-0 rounded object-cover"
										}) : /* @__PURE__ */ jsx(FileKindIcon, {
											kind: item.kind,
											className: "size-6 [&_svg]:size-3.5"
										}), /* @__PURE__ */ jsx(TruncatedText, {
											measure: "rest",
											children: item.name
										})]
									}),
									/* @__PURE__ */ jsx("span", {
										className: "text-[12px] text-muted-foreground capitalize",
										children: item.kind
									}),
									/* @__PURE__ */ jsx("span", {
										className: "text-end text-[12px] text-muted-foreground tabular-nums",
										children: /* @__PURE__ */ jsx("bdi", { children: format.bytes(item.size) })
									}),
									/* @__PURE__ */ jsx("span", {
										className: "text-end text-[12px] text-muted-foreground tabular-nums",
										children: dateFormat.format(item.createdAt)
									})
								]
							}, item.id))]
						})]
					}),
					page.total > 0 ? /* @__PURE__ */ jsx(Pager, {
						page,
						onPage: setPageNo,
						pageSize,
						pageSizes: PAGE_SIZES,
						onPageSize: (s) => {
							setPageSize(s);
							setPageNo(1);
						},
						className: "h-9 shrink-0 border-t px-2"
					}) : null,
					zone.drag !== "idle" ? /* @__PURE__ */ jsx("div", {
						className: cn("pointer-events-none absolute inset-1 z-10 grid place-items-center rounded-lg border-2 border-dashed backdrop-blur-[1px]", zone.drag === "reject" ? "border-destructive bg-destructive/10" : "border-primary bg-primary/10"),
						children: /* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-2 rounded-md bg-background px-3 py-1.5 font-medium shadow",
							children: [/* @__PURE__ */ jsx(CloudUpload, {
								className: "size-4 text-primary",
								"aria-hidden": true
							}), zone.drag === "reject" ? "Some files are not allowed here" : `Drop to upload to ${crumbs[crumbs.length - 1]?.name ?? rootLabel}`]
						})
					}) : null
				]
			}),
			/* @__PURE__ */ jsx(MediaPreviewDialog, {
				item: preview,
				items: page.rows,
				onItemChange: setPreview
			}),
			/* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(Confirm, {
				open: confirmDelete,
				onOpenChange: setConfirmDelete,
				destructive: true,
				title: `Delete ${selection.ids.size} file${selection.ids.size === 1 ? "" : "s"}?`,
				description: `${selected.slice(0, 3).map((s) => s.name).join(", ")}${selected.length > 3 ? ` and ${selected.length - 3} more` : ""} will be removed. This cannot be undone.`,
				confirmLabel: "Delete",
				cancelLabel: "Cancel",
				onConfirm: () => {
					onDelete?.([...selection.ids]);
					setSelection(EMPTY_SELECTION);
				}
			}) })
		]
	});
}
function FolderRow({ label, icon, active, count, depth, onClick }) {
	return /* @__PURE__ */ jsx("li", {
		role: "treeitem",
		"aria-selected": active,
		children: /* @__PURE__ */ jsxs("button", {
			type: "button",
			onClick,
			"aria-current": active ? "true" : void 0,
			className: cn("flex h-7 w-full items-center gap-1.5 rounded-md pe-2 text-start hover:bg-muted", active && "bg-muted font-medium"),
			style: { paddingInlineStart: 6 + depth * 12 },
			children: [
				/* @__PURE__ */ jsx("span", {
					className: cn("shrink-0", active ? "text-primary" : "text-muted-foreground"),
					children: icon
				}),
				/* @__PURE__ */ jsx(TruncatedText, {
					measure: "rest",
					children: label
				}),
				/* @__PURE__ */ jsx("span", {
					className: "ms-auto text-[11px] text-muted-foreground tabular-nums",
					children: count
				})
			]
		})
	});
}
function FolderTree({ folders, parentId, depth, current, onOpen, count }) {
	return childFolders(folders, parentId).map((f) => /* @__PURE__ */ jsx(FolderBranch, {
		folder: f,
		folders,
		depth,
		current,
		onOpen,
		count
	}, f.id));
}
function FolderBranch({ folder, folders, depth, current, onOpen, count }) {
	const active = current === folder.id;
	const open = current !== void 0 && current !== null && folderPath(folders, current).some((f) => f.id === folder.id);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(FolderRow, {
		label: folder.name,
		icon: open ? /* @__PURE__ */ jsx(FolderOpen, { className: "size-3.5" }) : /* @__PURE__ */ jsx(Folder, { className: "size-3.5" }),
		active,
		count: count(folder.id),
		depth,
		onClick: () => onOpen(folder.id)
	}), open ? /* @__PURE__ */ jsx(FolderTree, {
		folders,
		parentId: folder.id,
		depth: depth + 1,
		current,
		onOpen,
		count
	}) : null] });
}
//#endregion
export { MEDIA_VIEWS, MediaLibrary };
