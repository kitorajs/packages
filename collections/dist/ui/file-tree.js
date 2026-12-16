"use client";
import { parentIdOf, siblingNameTaken, sortFileNodes, treeFromPaths, withPaths } from "../core/file-tree.js";
import { cn, mutedClass } from "./styles.js";
import { useCollectionsMessages } from "./messages.js";
import { TreeView } from "./tree-view.js";
import { useMemo } from "react";
import { useDefaultLocale, useDefaultTimeZone } from "@kitora/primitives/react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { Folder, FolderOpen } from "lucide-react";
import { Highlight } from "@kitora/ui/highlight";
import { interpolate } from "@kitora/i18n/core";
import { TruncatedText } from "@kitora/ui/truncate";
import { fileKind, formatBytes } from "@kitora/upload/core";
import { FileKindIcon } from "@kitora/upload/ui";
//#region src/ui/file-tree.tsx
/** The tree with the files left out (a folder that held only files becomes empty). */
function foldersOf(items) {
	return items.filter((item) => item.kind === "folder").map((item) => item.children ? {
		...item,
		children: foldersOf(item.children)
	} : item);
}
/** Only folders hold children (the default `canHaveChildren` of a dragging file tree). */
const isFolder = (node) => node.kind === "folder";
/** The default hint: the node's own, else its size and its date, joined by a middle dot. */
function useDefaultHint() {
	const locale = useDefaultLocale();
	const timeZone = useDefaultTimeZone();
	const date = useMemo(() => new Intl.DateTimeFormat(locale, {
		dateStyle: "medium",
		...timeZone ? { timeZone } : {}
	}), [locale, timeZone]);
	return (node) => {
		if (node.hint !== void 0) return node.hint;
		const parts = [node.size !== void 0 ? formatBytes(node.size) : null, node.modified !== void 0 ? date.format(node.modified) : null].filter((p) => p !== null);
		return parts.length > 0 ? parts.join(" · ") : void 0;
	};
}
/** The folder icon (open or closed) or the upload kit's file-kind icon, at row size. */
function FileNodeIcon({ node, expanded }) {
	if (node.kind === "folder") {
		const Icon = expanded ? FolderOpen : Folder;
		return /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			"data-file-icon": "folder",
			className: cn("grid size-4 shrink-0 place-items-center", mutedClass),
			children: /* @__PURE__ */ jsx(Icon, { className: "size-3.5" })
		});
	}
	const kind = fileKind({
		name: node.label,
		type: node.mimeType ?? ""
	});
	return /* @__PURE__ */ jsx("span", {
		className: "contents",
		"data-file-icon": kind,
		children: /* @__PURE__ */ jsx(FileKindIcon, {
			kind,
			className: "size-4 rounded-[3px] [&_svg]:size-3.5"
		})
	});
}
/** The row content: icon, the name (truncated, the full name in `title`, filter matches marked) and the hint. */
function FileRowContent({ node, state, query, renderIcon, hint }) {
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [renderIcon ? /* @__PURE__ */ jsx("span", {
		className: "grid size-4 shrink-0 place-items-center [&_svg]:size-3.5",
		children: renderIcon(node, {
			expanded: state.expanded,
			selected: state.selected
		})
	}) : /* @__PURE__ */ jsx(FileNodeIcon, {
		node,
		expanded: state.expanded
	}), state.renaming ? /* @__PURE__ */ jsx(TreeView.Rename, { select: node.kind === "file" ? "stem" : "all" }) : /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(TruncatedText, {
		className: "flex-1",
		content: node.label,
		children: /* @__PURE__ */ jsx(Highlight, {
			text: node.label,
			query
		})
	}), hint ? /* @__PURE__ */ jsx("span", {
		className: cn("ms-auto shrink-0 ps-3 text-[11px] tabular-nums", mutedClass),
		children: hint
	}) : null] })] });
}
function FileTreeView({ items, sort = "folders-first", onOpenFile, foldersOnly = false, renderIcon, formatHint, separator = "/", onMove, canHaveChildren, validateName, caseSensitiveNames = false, ...tree }) {
	const nodes = useMemo(() => sortFileNodes(foldersOnly ? foldersOf(items) : items, sort), [
		items,
		foldersOnly,
		sort
	]);
	const msg = useCollectionsMessages();
	const checkName = (node, name) => {
		if (name.includes(separator)) return interpolate(msg.nameHasSeparator, { separator });
		if (siblingNameTaken(nodes, parentIdOf(nodes, node.id) ?? null, name, {
			exceptId: node.id,
			caseSensitive: caseSensitiveNames
		})) return interpolate(msg.nameTaken, { label: name });
		return validateName?.(node, name) ?? null;
	};
	const defaultHint = useDefaultHint();
	const hintOf = formatHint ?? defaultHint;
	return /* @__PURE__ */ jsx(TreeView.Root, {
		...tree,
		items: nodes,
		onAction: onOpenFile ? (node) => node.kind === "file" ? onOpenFile(node) : void 0 : void 0,
		canHaveChildren: canHaveChildren ?? isFolder,
		validateName: checkName,
		onMove: onMove ? (next, op) => onMove(withPaths(next, separator), op) : void 0,
		children: ({ rows, filter }) => /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(TreeView.Empty, {}), rows.map((d) => d.kind === "status" ? /* @__PURE__ */ jsx(TreeView.Status, { row: d }, d.key) : /* @__PURE__ */ jsx(TreeView.Item, {
			row: d.row,
			className: "pointer-coarse:h-11",
			children: (state) => /* @__PURE__ */ jsxs(Fragment$1, { children: [
				/* @__PURE__ */ jsx(TreeView.Toggle, {}),
				/* @__PURE__ */ jsx(TreeView.Check, {}),
				/* @__PURE__ */ jsx(FileRowContent, {
					node: d.row.item,
					state,
					query: filter,
					renderIcon,
					hint: hintOf(d.row.item)
				})
			] })
		}, d.key))] })
	});
}
function FileTree(props) {
	const { paths, items, separator = "/", ...rest } = props;
	const built = useMemo(() => items ?? treeFromPaths(paths ?? [], separator), [
		items,
		paths,
		separator
	]);
	return /* @__PURE__ */ jsx(FileTreeView, {
		...rest,
		separator,
		items: built
	});
}
//#endregion
export { FileNodeIcon, FileTree };
