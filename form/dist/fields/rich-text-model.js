//#region src/fields/rich-text-model.ts
/**
* Typography for rendered rich text (the repo has no typography plugin): compact
* 13px body, h2/h3, lists, quotes and code — the same classes in the editor and
* wherever an app renders the stored document.
*/
const RICH_TEXT_CONTENT_CLASS = [
	"text-[13px] leading-relaxed [&_p]:my-1",
	"[&_h2]:mt-2 [&_h2]:mb-1 [&_h2]:text-[15px] [&_h2]:font-semibold [&_h3]:mt-2 [&_h3]:mb-1 [&_h3]:text-[13px] [&_h3]:font-semibold",
	"[&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_li_p]:my-0",
	"[&_blockquote]:my-1 [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-2 [&_blockquote]:text-muted-foreground",
	"[&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono [&_code]:text-[12px]",
	"[&_pre]:my-1 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-muted [&_pre]:p-2 [&_pre_code]:bg-transparent [&_pre_code]:p-0",
	"[&_a]:text-primary [&_a]:underline [&_hr]:my-2 [&_hr]:border-border"
].join(" ");
//#endregion
export { RICH_TEXT_CONTENT_CLASS };
