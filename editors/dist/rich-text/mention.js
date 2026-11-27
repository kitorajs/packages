import { MENTION_CLASS } from "./mention-items.js";
import { PluginKey } from "@tiptap/pm/state";
import Mention from "@tiptap/extension-mention";
//#region src/rich-text/mention.ts
/** The text of a mention node (`@Ada`). */
function mentionText(attrs) {
	const label = attrs?.label;
	const id = attrs?.id;
	return `@${typeof label === "string" ? label : typeof id === "string" ? id : ""}`;
}
/** The mention extension over `source`, drawing its menu through `store`. */
function mentionExtension(store, source) {
	return Mention.extend({ renderMarkdown: (node) => mentionText(node.attrs) }).configure({
		HTMLAttributes: { class: MENTION_CLASS },
		renderText: ({ node }) => mentionText(node.attrs),
		suggestion: {
			char: "@",
			pluginKey: new PluginKey("mention"),
			items: async ({ query }) => [...await source()(query)],
			render: store.render
		}
	});
}
//#endregion
export { mentionExtension };
