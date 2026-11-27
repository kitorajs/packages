//#region src/core/file-tree.ts
/** What a file tree node is: a folder (may hold children) or a file. */
const FILE_NODE_KINDS = ["folder", "file"];
/** The default path separator. */
const DEFAULT_PATH_SEPARATOR = "/";
/** The segments of a path: empty segments (a leading, doubled or trailing separator) dropped. */
function segmentsOf(path, separator) {
	return path.split(separator).filter((segment) => segment.length > 0);
}
/**
* A tree of folders and files from a list of paths. Shared prefixes become one folder; a path
* ending in the separator is an (empty) folder; a repeated path appears once. Ids are the paths.
* Siblings stay in the order they first appear; sort them with `sortFileNodes`.
*/
function treeFromPaths(entries, separator = "/") {
	const root = /* @__PURE__ */ new Map();
	for (const entry of entries) {
		const raw = typeof entry === "string" ? entry : entry.path;
		const segments = segmentsOf(raw, separator);
		if (segments.length === 0) continue;
		const folderOnly = raw.endsWith(separator);
		let level = root;
		segments.forEach((label, i) => {
			const last = i === segments.length - 1;
			const kind = last && !folderOnly ? "file" : "folder";
			const id = segments.slice(0, i + 1).join(separator);
			const existing = level.get(label);
			const draft = existing && (existing.kind === "folder" || kind === "file") ? existing : {
				id,
				label,
				kind,
				details: null,
				children: existing?.children ?? /* @__PURE__ */ new Map()
			};
			const withDetails = last && kind === "file" && typeof entry !== "string" ? {
				...draft,
				details: entry
			} : draft;
			level.set(label, withDetails);
			level = withDetails.children;
		});
	}
	const build = (level) => [...level.values()].map((d) => {
		const base = {
			id: d.id,
			label: d.label,
			kind: d.kind,
			path: d.id
		};
		if (d.kind === "folder") return {
			...base,
			children: build(d.children)
		};
		const { size, mimeType, modified } = d.details ?? {};
		return {
			...base,
			...size !== void 0 ? { size } : {},
			...mimeType !== void 0 ? { mimeType } : {},
			...modified !== void 0 ? { modified } : {}
		};
	});
	return build(root);
}
/** One collator for natural order: case-insensitive, numbers by value ("file2" before "file10"). */
const NATURAL = /* @__PURE__ */ new Intl.Collator(void 0, {
	numeric: true,
	sensitivity: "base"
});
/** Compares two nodes folders first, then by name in natural order. */
function compareFileNodes(a, b) {
	if (a.kind !== b.kind) return a.kind === "folder" ? -1 : 1;
	return NATURAL.compare(a.label, b.label) || (a.label < b.label ? -1 : a.label > b.label ? 1 : 0);
}
/** The tree with every level sorted: folders first then natural order (the default), as given (`none`), or by a comparator. */
function sortFileNodes(items, sort = "folders-first") {
	if (sort === "none") return [...items];
	const compare = sort === "folders-first" ? compareFileNodes : sort;
	return items.toSorted(compare).map((item) => item.children ? {
		...item,
		children: sortFileNodes(item.children, sort)
	} : item);
}
/** A file name's extension without the dot ("pdf" for "report.pdf", "gz" for "a.tar.gz"); "" for none or a dot file (".gitignore"). */
function extensionOf(name) {
	const dot = name.lastIndexOf(".");
	return dot <= 0 || dot === name.length - 1 ? "" : name.slice(dot + 1);
}
/** A file name without its extension ("report" for "report.pdf", ".gitignore" for ".gitignore"). */
function stemOf(name) {
	const ext = extensionOf(name);
	return ext === "" ? name : name.slice(0, name.length - ext.length - 1);
}
/** The node `id`'s path from the root, its ancestors' labels and its own joined by the separator; null when it is not in the tree. */
function pathOf(items, id, separator = "/") {
	for (const item of items) {
		if (item.id === id) return item.label;
		if (item.children) {
			const below = pathOf(item.children, id, separator);
			if (below !== null) return `${item.label}${separator}${below}`;
		}
	}
	return null;
}
/** A path with its last segment replaced by `name` ("src/a.ts" renamed to "b.ts" is "src/b.ts"). */
function renamePath(path, name, separator = "/") {
	return [...segmentsOf(path, separator).slice(0, -1), name].join(separator);
}
/** A path moved under the folder at `parentPath` (null or "" for the root): the parent path plus the last segment. */
function movePath(path, parentPath, separator = "/") {
	const name = segmentsOf(path, separator).at(-1) ?? "";
	return [...parentPath ? segmentsOf(parentPath, separator) : [], name].join(separator);
}
/** The tree with every node's `path` re-derived from the labels (after a move or a rename); ids are kept, and a node whose path and children did not change is the same object. */
function withPaths(items, separator = "/", parentPath = "") {
	return items.map((item) => {
		const path = parentPath ? `${parentPath}${separator}${item.label}` : item.label;
		const children = item.children ? withPaths(item.children, separator, path) : void 0;
		const childrenSame = !item.children || children !== void 0 && children.every((child, i) => child === item.children?.[i]);
		if (item.path === path && childrenSame) return item;
		return children ? {
			...item,
			path,
			children
		} : {
			...item,
			path
		};
	});
}
/** The tree with node `id` renamed to `name`, its path and every path under it updated; ids are kept. */
function renameFileNode(items, id, name, separator = "/") {
	const rename = (level) => level.map((item) => item.id === id ? {
		...item,
		label: name
	} : item.children ? {
		...item,
		children: rename(item.children)
	} : item);
	return withPaths(rename(items), separator);
}
/** The children of the folder `parentId` (the root items for null); undefined when there is no such node. */
function childrenOf(items, parentId) {
	if (parentId === null) return items;
	for (const item of items) {
		if (item.id === parentId) return item.children ?? [];
		if (item.children) {
			const found = childrenOf(item.children, parentId);
			if (found) return found;
		}
	}
}
/** Whether another child of `parentId` (the root for null) already has the name `name`. */
function siblingNameTaken(items, parentId, name, { exceptId, caseSensitive = false } = {}) {
	const siblings = childrenOf(items, parentId) ?? [];
	const fold = (value) => caseSensitive ? value : value.toLocaleLowerCase();
	const wanted = fold(name);
	return siblings.some((s) => s.id !== exceptId && fold(s.label) === wanted);
}
/** The id of the folder holding node `id` (null at the root); undefined when the node is not in the tree. */
function parentIdOf(items, id, parent = null) {
	for (const item of items) {
		if (item.id === id) return parent;
		if (item.children) {
			const found = parentIdOf(item.children, id, item.id);
			if (found !== void 0) return found;
		}
	}
}
//#endregion
export { DEFAULT_PATH_SEPARATOR, FILE_NODE_KINDS, childrenOf, compareFileNodes, extensionOf, movePath, parentIdOf, pathOf, renameFileNode, renamePath, siblingNameTaken, sortFileNodes, stemOf, treeFromPaths, withPaths };
