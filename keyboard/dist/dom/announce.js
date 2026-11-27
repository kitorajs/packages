import { messageText } from "../core/commands.js";
//#region src/dom/announce.ts
/** How urgently a message interrupts the reader. */
const POLITENESS = ["polite", "assertive"];
/** Marks the kit's live regions (tests and the gallery find them by it). */
const ANNOUNCER_ATTR = "data-kb-announcer";
/**
* Delay between clearing the region and writing the message. Screen readers
* announce a live region on a content change; writing the same text twice in a
* row is no change, so the region is emptied first and filled a moment later.
*/
const ANNOUNCE_DELAY_MS = 50;
/** Visually hidden but read: the usual sr-only recipe, inline so the kit needs no stylesheet. */
const HIDDEN_STYLE = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0";
const shared = /* @__PURE__ */ new WeakMap();
function createRegion(doc, politeness) {
	const region = doc.createElement("div");
	region.setAttribute(ANNOUNCER_ATTR, politeness);
	region.setAttribute("aria-live", politeness);
	region.setAttribute("aria-atomic", "true");
	region.setAttribute("role", politeness === "assertive" ? "alert" : "status");
	region.setAttribute("style", HIDDEN_STYLE);
	doc.body.append(region);
	return region;
}
/** An announcer on `doc`; returns a silent one where there is no DOM (SSR). */
function createAnnouncer(doc = typeof document === "undefined" ? void 0 : document) {
	if (!doc?.body) return {
		announce() {},
		last: () => null,
		release() {}
	};
	const state = shared.get(doc) ?? {
		refs: 0,
		regions: {
			polite: createRegion(doc, "polite"),
			assertive: createRegion(doc, "assertive")
		},
		timers: /* @__PURE__ */ new Map(),
		last: null
	};
	shared.set(doc, state);
	state.refs++;
	let released = false;
	return {
		announce(text, options = {}) {
			if (released || text.trim() === "") return;
			const politeness = options.politeness ?? "polite";
			const region = state.regions[politeness];
			const pending = state.timers.get(politeness);
			if (pending !== void 0) clearTimeout(pending);
			region.textContent = "";
			state.last = text;
			state.timers.set(politeness, setTimeout(() => {
				state.timers.delete(politeness);
				region.textContent = text;
			}, 50));
		},
		last: () => state.last,
		release() {
			if (released) return;
			released = true;
			state.refs--;
			if (state.refs > 0) return;
			for (const timer of state.timers.values()) clearTimeout(timer);
			for (const region of Object.values(state.regions)) region.remove();
			shared.delete(doc);
		}
	};
}
/** The default message for a run's result (see the header). `title` is the command's title now. */
function resultAnnouncement(result, title) {
	switch (result.status) {
		case "ok": return typeof result.value === "string" && result.value.trim() !== "" ? {
			text: result.value,
			politeness: "polite"
		} : null;
		case "disabled": return {
			text: result.reason ?? `${title} is not available`,
			politeness: "polite"
		};
		case "error": return {
			text: `${title} failed`,
			politeness: "assertive"
		};
		case "vetoed":
		case "unknown": return null;
	}
}
/** The middleware name, so another middleware can tell it from its own in a chain. */
const ANNOUNCE_MIDDLEWARE = "keyboard.announce";
/** A middleware that speaks every run's result through `announcer` (K133). */
function announceResultsMiddleware(keyboard, announcer, options = {}) {
	const message = options.message ?? resultAnnouncement;
	const surfaces = options.invokedBy === void 0 ? null : new Set(options.invokedBy);
	return {
		name: ANNOUNCE_MIDDLEWARE,
		async run(invocation, next) {
			const speak = (result) => {
				if (surfaces && !surfaces.has(invocation.invokedBy)) return;
				const spec = keyboard.commands.get(invocation.id)?.spec;
				const said = message(result, spec ? messageText(spec.title) : invocation.id, invocation.invokedBy);
				if (said) announcer.announce(said.text, { politeness: said.politeness });
			};
			try {
				const result = await next();
				speak(result);
				return result;
			} catch (error) {
				speak({
					status: "error",
					error
				});
				throw error;
			}
		}
	};
}
/** Installs `announceResultsMiddleware` with its own announcer until the returned function is called. */
function announceResults(keyboard, options = {}) {
	const announcer = createAnnouncer(options.document);
	const remove = keyboard.use(announceResultsMiddleware(keyboard, announcer, options));
	return () => {
		remove();
		announcer.release();
	};
}
//#endregion
export { ANNOUNCER_ATTR, ANNOUNCE_DELAY_MS, ANNOUNCE_MIDDLEWARE, POLITENESS, announceResults, announceResultsMiddleware, createAnnouncer, resultAnnouncement };
