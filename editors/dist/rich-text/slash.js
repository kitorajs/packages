import { rankItems } from "../core/rank.js";
import { Extension } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import Suggestion from "@tiptap/suggestion";
//#region src/rich-text/slash.ts
/** Rows the menu shows at most, after ranking. */
const SLASH_LIMIT = 40;
/** Builds the slash extension over `items`, drawing through `store`; `bind` supplies the prompts. */
function slashExtension(store, items, prompts) {
	return Extension.create({
		name: "slashCommand",
		addProseMirrorPlugins() {
			return [Suggestion({
				editor: this.editor,
				char: "/",
				pluginKey: new PluginKey("slashCommand"),
				allow: ({ editor }) => !editor.isActive("codeBlock") && !editor.isActive("code"),
				items: ({ query }) => rankItems(items(), query, SLASH_LIMIT),
				command: ({ editor, range, props }) => props.run({
					editor,
					range,
					...prompts()
				}),
				render: store.render
			})];
		}
	});
}
//#endregion
export { slashExtension };
