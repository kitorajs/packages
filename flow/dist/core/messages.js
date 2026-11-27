//#region src/core/messages.ts
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
/** The default English wording. */
const DEFAULT_FLOW_MESSAGES = {
	connected: (from, to) => `Connected ${from} to ${to}.`,
	refused: {
		missing: "That port no longer exists.",
		"same-node": "A node cannot connect to itself.",
		direction: "Connect an output to an input.",
		duplicate: "Those ports are already connected.",
		type: "Those ports carry different data types.",
		full: "That port takes no more connections.",
		locked: "That node is locked.",
		custom: "That connection is not allowed here."
	},
	moved: (n) => `Moved ${plural(n, "node")}.`,
	selected: (id) => `Selected ${id}.`,
	deleted: (n) => `Deleted ${plural(n, "item")}.`,
	copied: (n) => `Copied ${plural(n, "node")}.`,
	cut: (n) => `Cut ${plural(n, "node")}.`,
	pasted: (n) => `Pasted ${plural(n, "node")}.`,
	duplicated: (n) => `Duplicated ${plural(n, "node")}.`,
	undone: "Undone.",
	redone: "Redone."
};
//#endregion
export { DEFAULT_FLOW_MESSAGES };
