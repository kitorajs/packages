//#region src/core/fake-adapter.ts
/** Pause between streamed deltas, in ms, when `tokenDelayMs` is not set. */
const DEFAULT_TOKEN_DELAY_MS = 18;
/** Pause before the first chunk, in ms, when `firstTokenMs` is not set. */
const DEFAULT_FIRST_TOKEN_MS = 350;
/** Resolves after `ms`, or rejects with an AbortError as soon as `signal` aborts. */
function sleep(ms, signal) {
	return new Promise((resolve, reject) => {
		if (signal.aborted) return reject(new DOMException("Aborted", "AbortError"));
		if (ms <= 0) return resolve();
		const timer = setTimeout(() => {
			signal.removeEventListener("abort", onAbort);
			resolve();
		}, ms);
		const onAbort = () => {
			clearTimeout(timer);
			reject(new DOMException("Aborted", "AbortError"));
		};
		signal.addEventListener("abort", onAbort, { once: true });
	});
}
/** Splits text into word-sized deltas that keep their whitespace, the way model tokens arrive. */
function tokenize(text) {
	return text.match(/\s*\S{1,6}|\s+/g) ?? [];
}
/** The last user message's text in a request, for scripts that answer by keyword. */
function lastUserText(request) {
	return (request.messages.findLast((m) => m.role === "user")?.parts ?? []).flatMap((p) => p.type === "text" ? [p.text] : []).join("\n");
}
/** Creates a `ChatAdapter` that streams scripted replies with realistic timing, for demos and tests; nothing leaves the page. */
function createScriptedAdapter(options) {
	const delay = options.tokenDelayMs ?? 18;
	const first = options.firstTokenMs ?? 350;
	return { async *stream(request, signal) {
		await sleep(first, signal);
		for (const step of options.script(request)) {
			if (signal.aborted) return;
			switch (step.type) {
				case "wait":
					await sleep(step.ms, signal);
					break;
				case "throw": throw new Error(step.message);
				case "stream-text":
					for (const delta of tokenize(step.text)) {
						yield {
							type: "text-delta",
							delta
						};
						await sleep(delay, signal);
					}
					break;
				case "stream-reasoning": {
					const started = Date.now();
					for (const delta of tokenize(step.text)) {
						yield {
							type: "reasoning-delta",
							delta
						};
						await sleep(delay, signal);
					}
					yield {
						type: "reasoning-end",
						durationMs: step.durationMs ?? Date.now() - started
					};
					break;
				}
				default: yield step;
			}
		}
	} };
}
//#endregion
export { DEFAULT_FIRST_TOKEN_MS, DEFAULT_TOKEN_DELAY_MS, createScriptedAdapter, lastUserText, sleep, tokenize };
