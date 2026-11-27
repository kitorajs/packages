//#region src/core/markdown.ts
const FENCE = /^(\s{0,3})(`{3,}|~{3,})\s*([\w+#.-]*)\s*$/;
const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const BULLET = /^\s{0,3}[-*+]\s+(.*)$/;
const ORDERED = /^\s{0,3}(\d{1,9})[.)]\s+(.*)$/;
const TASK = /^\[([ xX])\]\s+(.*)$/;
const QUOTE = /^\s{0,3}>\s?(.*)$/;
const HR = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/;
const TABLE_DELIM = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
/** Only these schemes become links; anything else (javascript:, data:) stays text. */
const SAFE_HREF = /^(https?:\/\/|mailto:)/i;
const headingLevel = (n) => n <= 1 ? 1 : n === 2 ? 2 : n === 3 ? 3 : n === 4 ? 4 : n === 5 ? 5 : 6;
function splitRow(line) {
	return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
}
function alignOf(cell) {
	const left = cell.startsWith(":");
	const right = cell.endsWith(":");
	return left && right ? "center" : right ? "right" : left ? "left" : null;
}
/** True when `line` starts a block other than a paragraph, which ends a running paragraph. */
function startsBlock(line) {
	return FENCE.test(line) || HEADING.test(line) || BULLET.test(line) || ORDERED.test(line) || QUOTE.test(line) || HR.test(line);
}
/** Parses markdown into blocks; tolerant of half-written input, so a streaming reply renders as it arrives. */
function parseMarkdown(source) {
	const lines = source.replace(/\r\n?/g, "\n").split("\n");
	const blocks = [];
	let i = 0;
	while (i < lines.length) {
		const line = lines[i] ?? "";
		if (line.trim() === "") {
			i++;
			continue;
		}
		const fence = FENCE.exec(line);
		if (fence) {
			const marker = fence[2] ?? "```";
			const body = [];
			i++;
			let open = true;
			while (i < lines.length) {
				const l = lines[i] ?? "";
				const t = l.trim();
				if (t.length >= marker.length && t.split("").every((c) => c === marker[0])) {
					open = false;
					i++;
					break;
				}
				body.push(l);
				i++;
			}
			blocks.push({
				type: "code",
				lang: fence[3] ?? "",
				text: body.join("\n"),
				open
			});
			continue;
		}
		const heading = HEADING.exec(line);
		if (heading) {
			blocks.push({
				type: "heading",
				level: headingLevel((heading[1] ?? "#").length),
				children: parseInline(heading[2] ?? "")
			});
			i++;
			continue;
		}
		if (HR.test(line)) {
			blocks.push({ type: "hr" });
			i++;
			continue;
		}
		if (QUOTE.test(line)) {
			const inner = [];
			while (i < lines.length) {
				const m = QUOTE.exec(lines[i] ?? "");
				if (!m) break;
				inner.push(m[1] ?? "");
				i++;
			}
			blocks.push({
				type: "quote",
				children: parseMarkdown(inner.join("\n"))
			});
			continue;
		}
		const bullet = BULLET.exec(line);
		const ordered = ORDERED.exec(line);
		if (bullet || ordered) {
			const isOrdered = !bullet;
			const items = [];
			const start = ordered ? Number(ordered[1]) : 1;
			while (i < lines.length) {
				const l = lines[i] ?? "";
				const m = isOrdered ? ORDERED.exec(l) : BULLET.exec(l);
				if (m) {
					const text = (isOrdered ? m[2] : m[1]) ?? "";
					const task = TASK.exec(text);
					items.push(task ? {
						children: parseInline(task[2] ?? ""),
						checked: task[1] !== " "
					} : { children: parseInline(text) });
					i++;
					continue;
				}
				const last = items[items.length - 1];
				if (last && l.trim() !== "" && /^\s{2,}/.test(l) && !startsBlock(l)) {
					items[items.length - 1] = {
						...last,
						children: [
							...last.children,
							{
								type: "text",
								text: " "
							},
							...parseInline(l.trim())
						]
					};
					i++;
					continue;
				}
				break;
			}
			blocks.push({
				type: "list",
				ordered: isOrdered,
				start,
				items
			});
			continue;
		}
		if (line.includes("|") && TABLE_DELIM.test(lines[i + 1] ?? "") && (lines[i + 1] ?? "").includes("-")) {
			const head = splitRow(line);
			const align = splitRow(lines[i + 1] ?? "").map(alignOf);
			i += 2;
			const rows = [];
			while (i < lines.length && (lines[i] ?? "").includes("|") && (lines[i] ?? "").trim() !== "") {
				const cells = splitRow(lines[i] ?? "");
				rows.push(head.map((_, c) => parseInline(cells[c] ?? "")));
				i++;
			}
			blocks.push({
				type: "table",
				align: head.map((_, c) => align[c] ?? null),
				head: head.map((h) => parseInline(h)),
				rows
			});
			continue;
		}
		const para = [];
		while (i < lines.length) {
			const l = lines[i] ?? "";
			if (l.trim() === "" || para.length > 0 && startsBlock(l)) break;
			para.push(l.trim());
			i++;
		}
		blocks.push({
			type: "paragraph",
			children: parseInline(para.join("\n"))
		});
	}
	return blocks;
}
/** Delimited spans tried in order at each position; the first that closes wins. */
const SPANS = [
	{
		open: "**",
		type: "strong"
	},
	{
		open: "__",
		type: "strong"
	},
	{
		open: "~~",
		type: "del"
	},
	{
		open: "*",
		type: "em"
	},
	{
		open: "_",
		type: "em"
	}
];
const URL_RE = /^https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"]/;
const LINK_RE = /^\[([^\]]+)\]\(([^)\s]+)\)/;
const CITE_RE = /^\[(\d{1,3})\]/;
/** Parses one line's inline markdown (code, bold, italic, strike, links, bare URLs, citations); unsafe link schemes stay text. */
function parseInline(text) {
	const out = [];
	let buffer = "";
	const flush = () => {
		if (buffer) out.push({
			type: "text",
			text: buffer
		});
		buffer = "";
	};
	let i = 0;
	while (i < text.length) {
		const rest = text.slice(i);
		const ch = text[i] ?? "";
		if (ch === "\\" && i + 1 < text.length) {
			buffer += text[i + 1] ?? "";
			i += 2;
			continue;
		}
		if (ch === "`") {
			const close = text.indexOf("`", i + 1);
			if (close > i + 1) {
				flush();
				out.push({
					type: "code",
					text: text.slice(i + 1, close)
				});
				i = close + 1;
				continue;
			}
		}
		if (ch === "[") {
			const link = LINK_RE.exec(rest);
			if (link) {
				flush();
				const href = link[2] ?? "";
				const label = parseInline(link[1] ?? "");
				out.push(SAFE_HREF.test(href) ? {
					type: "link",
					href,
					children: label
				} : {
					type: "text",
					text: link[1] ?? ""
				});
				i += link[0].length;
				continue;
			}
			const cite = CITE_RE.exec(rest);
			if (cite) {
				flush();
				out.push({
					type: "cite",
					index: Number(cite[1])
				});
				i += cite[0].length;
				continue;
			}
		}
		if (ch === "h") {
			const url = URL_RE.exec(rest);
			if (url && (i === 0 || /\s|\(/.test(text[i - 1] ?? ""))) {
				flush();
				out.push({
					type: "link",
					href: url[0],
					children: [{
						type: "text",
						text: url[0]
					}]
				});
				i += url[0].length;
				continue;
			}
		}
		const span = SPANS.find((s) => rest.startsWith(s.open));
		if (span) {
			const close = (text[i + span.open.length] ?? "").trim() === "" ? -1 : text.indexOf(span.open, i + span.open.length + 1);
			const intraword = span.open.startsWith("_") && /\w/.test(text[i - 1] ?? "");
			if (close > 0 && !intraword && (text[close - 1] ?? " ").trim() !== "") {
				flush();
				out.push({
					type: span.type,
					children: parseInline(text.slice(i + span.open.length, close))
				});
				i = close + span.open.length;
				continue;
			}
		}
		buffer += ch;
		i++;
	}
	flush();
	return out;
}
//#endregion
export { parseInline, parseMarkdown };
