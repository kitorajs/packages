//#region src/core/shell.ts
/** Creates a {@link ShellOutput}; chunks emitted before the first subscriber are kept and replayed to it. */
function createShellOutput() {
	const listeners = /* @__PURE__ */ new Set();
	let backlog = [];
	return {
		emit(chunk) {
			if (listeners.size === 0) backlog.push(chunk);
			else for (const l of listeners) l(chunk);
		},
		subscribe(listener) {
			listeners.add(listener);
			if (backlog.length > 0) {
				const replay = backlog.join("");
				backlog = [];
				listener(replay);
			}
			return () => {
				listeners.delete(listener);
			};
		}
	};
}
const CSI = "\x1B[";
const sgr = (codes, text) => `${CSI}${codes}m${text}${CSI}0m`;
/** The default prompt of the fake shell. */
const SHELL_DEFAULT_PROMPT = `${sgr("1;32", "user@kitora")}:${sgr("1;34", "~")}$ `;
const DEFAULT_FILES = {
	"README.md": "# Kitora\n\nA React + Tailwind UI kit. Try `build`, `colors` or `seq 100000`.\n",
	"package.json": "{\n  \"name\": \"kitora\",\n  \"private\": true,\n  \"scripts\": { \"build\": \"tsdown\", \"test\": \"vitest\" }\n}\n",
	"src/index.ts": "export * from \"./core\"\nexport * from \"./react\"\n",
	"src/core/ansi.ts": "// streaming ANSI parser\n",
	"src/react/terminal.tsx": "// headless terminal parts\n",
	".gitignore": "node_modules\ndist\n"
};
/** Split a command line on whitespace, honouring single and double quotes. */
function splitShellArgs(line) {
	const out = [];
	let cur = "";
	let quote = null;
	let has = false;
	for (const ch of line) if (quote) {
		if (ch === quote) quote = null;
		else cur += ch;
	} else if (ch === "\"" || ch === "'") {
		quote = ch;
		has = true;
	} else if (/\s/.test(ch)) {
		if (has || cur) out.push(cur);
		cur = "";
		has = false;
	} else cur += ch;
	if (has || cur) out.push(cur);
	return out;
}
const pad = (s, n) => s.length >= n ? s : s + " ".repeat(n - s.length);
function colorTest() {
	const lines = [];
	const names = [
		"black",
		"red",
		"green",
		"yellow",
		"blue",
		"magenta",
		"cyan",
		"white"
	];
	lines.push(sgr("1", "16 colours"));
	lines.push(names.map((n, i) => sgr(i === 0 ? "30;47" : `${30 + i}`, pad(n, 8))).join(""));
	lines.push(names.map((n, i) => sgr(`${90 + i}`, pad(n, 8))).join(""));
	lines.push(names.map((_, i) => `${CSI}${40 + i}m        ${CSI}0m`).join(""));
	lines.push(names.map((_, i) => `${CSI}${100 + i}m        ${CSI}0m`).join(""));
	lines.push("");
	lines.push(`${sgr("1", "bold")}  ${sgr("2", "dim")}  ${sgr("3", "italic")}  ${sgr("4", "underline")}  ${sgr("7", " inverse ")}  ${sgr("9", "strike")}`);
	lines.push("");
	lines.push(sgr("1", "256 colours"));
	for (let row = 0; row < 6; row++) {
		let s = "";
		for (let col = 0; col < 36; col++) s += `${CSI}48;5;${16 + row * 36 + col}m  `;
		lines.push(`${s}${CSI}0m`);
	}
	let grey = "";
	for (let i = 232; i < 256; i++) grey += `${CSI}48;5;${i}m   `;
	lines.push(`${grey}${CSI}0m`);
	lines.push("");
	lines.push(sgr("1", "truecolor"));
	let rainbow = "";
	for (let i = 0; i < 72; i++) {
		const h = i / 72 * 6;
		const x = Math.round(255 * (1 - Math.abs(h % 2 - 1)));
		const [r, g, b] = h < 1 ? [
			255,
			x,
			0
		] : h < 2 ? [
			x,
			255,
			0
		] : h < 3 ? [
			0,
			255,
			x
		] : h < 4 ? [
			0,
			x,
			255
		] : h < 5 ? [
			x,
			0,
			255
		] : [
			255,
			0,
			x
		];
		rainbow += `${CSI}48;2;${r};${g};${b}m `;
	}
	lines.push(`${rainbow}${CSI}0m`);
	return `${lines.join("\n")}\n`;
}
function treeOf(files) {
	const root = {};
	for (const path of Object.keys(files).toSorted()) {
		let node = root;
		for (const part of path.split("/")) {
			const child = node[part] ?? {};
			node[part] = child;
			node = child;
		}
	}
	const out = [sgr("1;34", ".")];
	const walk = (node, prefix) => {
		const names = Object.keys(node);
		names.forEach((name, i) => {
			const last = i === names.length - 1;
			const child = node[name] ?? {};
			const dir = Object.keys(child).length > 0;
			out.push(`${prefix}${last ? "└── " : "├── "}${dir ? sgr("1;34", name) : name}`);
			if (dir) walk(child, prefix + (last ? "    " : "│   "));
		});
	};
	walk(root, "");
	return `${out.join("\n")}\n`;
}
const SPINNER = [
	"⠋",
	"⠙",
	"⠹",
	"⠸",
	"⠼",
	"⠴",
	"⠦",
	"⠧",
	"⠇",
	"⠏"
];
/** A realistic streamed build: steps, a `\r`-redrawn progress bar, a warning and a summary. */
async function fakeBuild(ctx) {
	const { write, sleep } = ctx;
	write(`${sgr("1", "> kitora@0.0.0 build")}\n${sgr("2", "> tsdown && vite build")}\n\n`);
	for (const step of [
		"Resolving packages",
		"Type-checking 214 files",
		"Bundling core",
		"Bundling react",
		"Bundling ui",
		"Writing declarations"
	]) {
		for (let f = 0; f < 6; f++) {
			write(`\r${sgr("36", SPINNER[f % SPINNER.length] ?? "-")} ${step}…${CSI}K`);
			await sleep(70);
		}
		write(`\r${sgr("32", "✓")} ${step}${CSI}K\n`);
	}
	write(`${sgr("33", "warn")}  ${sgr("2", "src/ui/terminal.tsx:42")} unused export ${sgr("1", "TerminalLegacy")}\n`);
	const width = 30;
	for (let p = 0; p <= 100; p += 5) {
		const filled = Math.round(p / 100 * width);
		write(`\r${sgr("2", "chunks")} [${sgr("32", "█".repeat(filled))}${sgr("2", "░".repeat(width - filled))}] ${String(p).padStart(3)}%`);
		await sleep(40);
	}
	write("\n\n");
	for (const [file, size] of [
		["dist/index.js", "48.21 kB"],
		["dist/index.d.ts", "12.07 kB"],
		["dist/core.js", "18.90 kB"],
		["dist/ui.css", "6.44 kB"]
	]) {
		write(`  ${sgr("2", "dist/")}${sgr("36", file.slice(5))}  ${sgr("1", size)}\n`);
		await sleep(30);
	}
	write(`\n${sgr("1;32", "✓ built in 1.84s")}\n`);
}
/** Build the default command table for a set of files. */
function builtinCommands(clear) {
	return {
		help: ({ write }) => {
			write(`${[
				["help", "this list"],
				["ls", "list files"],
				["cat FILE", "print a file"],
				["tree", "the file tree"],
				["echo TEXT", "print TEXT"],
				["date", "the current date"],
				["colors", "16 / 256 / truecolor test"],
				["build", "a streamed fake build (Ctrl+C stops it)"],
				["seq N", "print 1..N (try 100000)"],
				["clear", "clear the screen (or Ctrl+L)"]
			].map(([c, d]) => `  ${sgr("1;36", pad(c, 10))} ${sgr("2", d)}`).join("\n")}\n`);
		},
		ls: ({ write, files }) => {
			write(`${[...new Set(Object.keys(files).map((p) => p.includes("/") ? `${p.split("/")[0] ?? ""}/` : p))].toSorted().map((n) => n.endsWith("/") ? sgr("1;34", n.slice(0, -1)) : n).join("  ")}\n`);
		},
		cat: ({ args, write, files }) => {
			if (args.length === 0) return write(`${sgr("31", "cat: missing file operand")}\n`);
			for (const a of args) {
				const body = files[a];
				write(body === void 0 ? `${sgr("31", `cat: ${a}: No such file or directory`)}\n` : body.endsWith("\n") ? body : `${body}\n`);
			}
		},
		tree: ({ write, files }) => write(treeOf(files)),
		echo: ({ args, write }) => write(`${args.join(" ")}\n`),
		date: ({ write }) => write(`${(/* @__PURE__ */ new Date()).toString()}\n`),
		pwd: ({ write }) => write("/home/user/kitora\n"),
		whoami: ({ write }) => write("user\n"),
		colors: ({ write }) => write(colorTest()),
		build: fakeBuild,
		seq: ({ args, write }) => {
			const n = Math.min(1e6, Math.max(0, Number.parseInt(args[0] ?? "10", 10) || 0));
			const block = 1e4;
			for (let start = 1; start <= n; start += block) {
				let s = "";
				for (let i = start; i < Math.min(n + 1, start + block); i++) s += `${i}\n`;
				write(s);
			}
		},
		clear: () => clear()
	};
}
/** The default demo session: in-memory files, the built-in commands, streamed output and interrupts. */
function createFakeShell(options = {}) {
	const out = createShellOutput();
	const prompt = options.prompt ?? SHELL_DEFAULT_PROMPT;
	const files = options.files ?? DEFAULT_FILES;
	const commands = {
		...builtinCommands(() => out.emit(`${CSI}H${CSI}2J`)),
		...options.commands
	};
	let controller = null;
	let queue = Promise.resolve();
	const banner = options.banner ?? `${sgr("1", "Kitora shell")} ${sgr("2", "— type")} ${sgr("36", "help")} ${sgr("2", "to see the commands")}\n`;
	out.emit(banner + prompt);
	async function exec(line) {
		const [name, ...args] = splitShellArgs(line.trim());
		if (!name) return;
		const command = commands[name];
		if (!command) {
			out.emit(`${sgr("31", `${name}: command not found`)}\n`);
			return;
		}
		const ac = new AbortController();
		controller = ac;
		const sleep = (ms) => new Promise((resolve, reject) => {
			if (ac.signal.aborted) return reject(ac.signal.reason);
			const t = setTimeout(resolve, ms);
			ac.signal.addEventListener("abort", () => {
				clearTimeout(t);
				reject(ac.signal.reason);
			}, { once: true });
		});
		try {
			await command({
				args,
				write: (text) => {
					if (!ac.signal.aborted) out.emit(text);
				},
				signal: ac.signal,
				sleep,
				files
			});
		} catch (error) {
			if (!ac.signal.aborted) out.emit(`${sgr("31", error instanceof Error ? error.message : String(error))}\n`);
		} finally {
			if (controller === ac) controller = null;
		}
	}
	function submit(line) {
		queue = queue.then(async () => {
			await exec(line);
			out.emit(prompt);
		});
		return queue;
	}
	return {
		localEcho: true,
		get busy() {
			return controller !== null;
		},
		write(data) {
			for (const line of data.split("\n").slice(0, -1)) submit(line);
		},
		subscribe: out.subscribe,
		interrupt() {
			if (controller) controller.abort(/* @__PURE__ */ new Error("interrupted"));
			else out.emit(prompt);
		},
		complete(line, cursor) {
			const head = line.slice(0, cursor);
			const words = splitShellArgs(head);
			const completingCommand = words.length === 0 || words.length === 1 && !/\s$/.test(head);
			const partial = /\s$/.test(head) ? "" : words[words.length - 1] ?? "";
			const matches = (completingCommand ? Object.keys(commands) : Object.keys(files)).filter((c) => c.startsWith(partial)).toSorted();
			if (matches.length === 0) return {};
			const base = head.slice(0, head.length - partial.length);
			if (matches.length === 1) return { value: `${base}${matches[0] ?? ""} ${line.slice(cursor)}`.replace(/\s+$/, " ") };
			let common = matches[0] ?? "";
			for (const m of matches) while (!m.startsWith(common)) common = common.slice(0, -1);
			return {
				value: common.length > partial.length ? `${base}${common}${line.slice(cursor)}` : void 0,
				candidates: matches
			};
		},
		async run(line) {
			out.emit(`${line}\n`);
			await submit(line);
		},
		dispose() {
			controller?.abort(/* @__PURE__ */ new Error("disposed"));
		}
	};
}
//#endregion
export { SHELL_DEFAULT_PROMPT, createFakeShell, createShellOutput, splitShellArgs };
