import { CheckSquare, Code2, Heading1, Heading2, Heading3, Image, ImagePlus, List, ListOrdered, Minus, Pilcrow, Quote, Table } from "lucide-react";
//#region src/rich-text/slash-items.ts
/** Rows a new table gets, header included. */
const NEW_TABLE_ROWS = 3;
const NEW_TABLE_COLS = 3;
/** The built-in blocks, in menu order. */
const DEFAULT_SLASH_ITEMS = [
	{
		id: "paragraph",
		title: "Text",
		description: "Plain paragraph",
		keywords: ["paragraph", "p"],
		group: "Basic blocks",
		icon: Pilcrow,
		run: ({ editor, range }) => editor.chain().focus().deleteRange(range).setParagraph().run()
	},
	{
		id: "h1",
		title: "Heading 1",
		description: "Big section heading",
		keywords: ["h1", "title"],
		group: "Basic blocks",
		icon: Heading1,
		run: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHeading({ level: 1 }).run()
	},
	{
		id: "h2",
		title: "Heading 2",
		description: "Medium section heading",
		keywords: ["h2", "subtitle"],
		group: "Basic blocks",
		icon: Heading2,
		run: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHeading({ level: 2 }).run()
	},
	{
		id: "h3",
		title: "Heading 3",
		description: "Small section heading",
		keywords: ["h3"],
		group: "Basic blocks",
		icon: Heading3,
		run: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHeading({ level: 3 }).run()
	},
	{
		id: "bullet",
		title: "Bulleted list",
		description: "A simple list",
		keywords: [
			"ul",
			"unordered",
			"bullet"
		],
		group: "Lists",
		icon: List,
		run: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleBulletList().run()
	},
	{
		id: "ordered",
		title: "Numbered list",
		description: "A list with numbers",
		keywords: [
			"ol",
			"ordered",
			"number"
		],
		group: "Lists",
		icon: ListOrdered,
		run: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleOrderedList().run()
	},
	{
		id: "todo",
		title: "To-do list",
		description: "Track tasks with checkboxes",
		keywords: [
			"task",
			"checkbox",
			"check"
		],
		group: "Lists",
		icon: CheckSquare,
		run: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleTaskList().run()
	},
	{
		id: "quote",
		title: "Quote",
		description: "Capture a quotation",
		keywords: ["blockquote", "citation"],
		group: "Blocks",
		icon: Quote,
		run: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleBlockquote().run()
	},
	{
		id: "code",
		title: "Code block",
		description: "Highlighted code",
		keywords: [
			"pre",
			"snippet",
			"fence"
		],
		group: "Blocks",
		icon: Code2,
		run: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleCodeBlock().run()
	},
	{
		id: "divider",
		title: "Divider",
		description: "A horizontal rule",
		keywords: [
			"hr",
			"rule",
			"separator",
			"line"
		],
		group: "Blocks",
		icon: Minus,
		run: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHorizontalRule().run()
	},
	{
		id: "table",
		title: "Table",
		description: "A 3 × 3 table with a header",
		keywords: [
			"grid",
			"rows",
			"columns"
		],
		group: "Blocks",
		icon: Table,
		run: ({ editor, range }) => editor.chain().focus().deleteRange(range).insertTable({
			rows: NEW_TABLE_ROWS,
			cols: NEW_TABLE_COLS,
			withHeaderRow: true
		}).run()
	},
	{
		id: "image-upload",
		title: "Image",
		description: "Upload from your computer",
		keywords: [
			"picture",
			"photo",
			"upload",
			"img"
		],
		group: "Media",
		icon: ImagePlus,
		run: ({ editor, range, pickImageFile }) => {
			editor.chain().focus().deleteRange(range).run();
			pickImageFile();
		}
	},
	{
		id: "image-url",
		title: "Image from URL",
		description: "Embed an image by link",
		keywords: [
			"picture",
			"photo",
			"link",
			"img"
		],
		group: "Media",
		icon: Image,
		run: ({ editor, range, promptImageUrl }) => {
			editor.chain().focus().deleteRange(range).run();
			promptImageUrl();
		}
	}
];
//#endregion
export { DEFAULT_SLASH_ITEMS };
