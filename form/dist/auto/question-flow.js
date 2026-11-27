"use client";
import { useFormStore } from "../react/context.js";
import { useFormEvent } from "../react/observe.js";
import { AutoFormProvider, AutoQuestion } from "./auto-form.js";
import { useLayoutEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Button } from "@kitora/ui/button";
//#region src/auto/question-flow.tsx
/** Texts of the flow chrome. */
const QUESTION_FLOW_TEXT = {
	next: "OK",
	back: "Back",
	submit: "Submit",
	hint: "press Enter ↵",
	progress: "Question {n} of {total}"
};
/** The field nodes a flow asks, in definition order (sections and `when` scopes are walked; arrays and named groups are not asked). */
function flowQuestions(nodes) {
	return nodes.flatMap((n) => {
		if (n.kind === "field") return [n];
		if (n.kind === "section" || n.kind === "scope") return flowQuestions(n.children);
		return [];
	});
}
const isRecord = (j) => typeof j === "object" && j !== null && !Array.isArray(j);
function goToRules(node) {
	const raw = node.props?.goTo;
	if (!Array.isArray(raw)) return [];
	return raw.flatMap((r) => isRecord(r) && typeof r.to === "string" && "if" in r ? [{
		if: r.if,
		to: r.to
	}] : []);
}
function FlowBody({ questions, onDone }) {
	const store = useFormStore();
	const [current, setCurrent] = useState(0);
	const [stack, setStack] = useState([]);
	const [done, setDone] = useState(false);
	const box = useRef(null);
	useFormEvent("status", (e) => {
		if (e.status === "success") setDone(true);
	});
	const isActive = (i) => store.getState(questions[i].name).active;
	const nextIndex = (from) => {
		for (const rule of goToRules(questions[from])) if (store.evaluate(rule.if) === true) {
			const to = questions.findIndex((q) => q.name === rule.to);
			if (to >= 0 && isActive(to)) return to;
		}
		for (let i = from + 1; i < questions.length; i++) if (isActive(i)) return i;
		return null;
	};
	const shown = useRef(current);
	useLayoutEffect(() => {
		if (shown.current === current) return;
		shown.current = current;
		box.current?.querySelector("input:not([type=hidden]),textarea,button[role=combobox],[role=radio][tabindex='0'],[role=spinbutton],button[aria-haspopup]")?.focus();
	}, [current]);
	const q = questions[current];
	const remaining = (() => {
		let n = 0;
		for (let i = current; i !== null && i < questions.length;) {
			n++;
			const nx = nextIndex(i);
			if (nx === null) break;
			i = nx;
		}
		return n;
	})();
	const total = stack.length + remaining;
	const last = nextIndex(current) === null;
	const advance = async () => {
		if ((await store.validate(q.name)).issues.some((i) => i.path === q.name || i.path.startsWith(`${q.name}.`))) return;
		store.markTouched(q.name);
		const nx = nextIndex(current);
		if (nx === null) {
			box.current?.closest("form")?.requestSubmit();
			return;
		}
		setStack((s) => [...s, current]);
		setCurrent(nx);
	};
	const back = () => {
		const prev = stack[stack.length - 1];
		if (prev === void 0) return;
		setStack((s) => s.slice(0, -1));
		setCurrent(prev);
	};
	const onKeyDown = (e) => {
		if (e.key !== "Enter" || e.shiftKey) return;
		const t = e.target;
		if (t instanceof HTMLButtonElement && !t.matches("[aria-haspopup]")) return;
		e.preventDefault();
		advance();
	};
	if (done) return /* @__PURE__ */ jsx("div", {
		role: "status",
		children: onDone ?? "Thanks — your answers were sent."
	});
	const pipe = q.props?.pipe;
	const label = pipe !== void 0 ? String(store.evaluate(pipe) ?? "") : void 0;
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2 text-xs text-muted-foreground",
				children: [/* @__PURE__ */ jsx("span", {
					"aria-live": "polite",
					children: QUESTION_FLOW_TEXT.progress.replace("{n}", String(stack.length + 1)).replace("{total}", String(total))
				}), /* @__PURE__ */ jsx("div", {
					role: "progressbar",
					"aria-label": "Progress",
					"aria-valuemin": 0,
					"aria-valuemax": total,
					"aria-valuenow": stack.length,
					className: "h-1 flex-1 overflow-hidden rounded bg-muted",
					children: /* @__PURE__ */ jsx("div", {
						className: "h-full bg-primary transition-[width]",
						style: { width: `${total ? stack.length / total * 100 : 0}%` }
					})
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				ref: box,
				role: "group",
				onKeyDown,
				"data-question": q.name,
				children: /* @__PURE__ */ jsx(AutoQuestion, {
					node: q,
					label
				})
			}, q.name),
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2",
				children: [
					/* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: "outline",
						size: "sm",
						disabled: stack.length === 0,
						onClick: back,
						children: QUESTION_FLOW_TEXT.back
					}),
					/* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "sm",
						onClick: () => void advance(),
						children: last ? QUESTION_FLOW_TEXT.submit : QUESTION_FLOW_TEXT.next
					}),
					/* @__PURE__ */ jsx("span", {
						className: "text-xs text-muted-foreground",
						children: QUESTION_FLOW_TEXT.hint
					})
				]
			})
		]
	});
}
/** A definition asked one question at a time, with skip logic, jumps, an answer-level back stack and piping. */
function QuestionFlow({ def, defaultValues, onSubmit, widgets, done, className }) {
	const questions = flowQuestions(def.fields);
	return /* @__PURE__ */ jsx(AutoFormProvider, {
		def,
		defaultValues,
		onSubmit,
		widgets,
		className,
		children: /* @__PURE__ */ jsx(FlowBody, {
			questions,
			onDone: done
		})
	});
}
//#endregion
export { QUESTION_FLOW_TEXT, QuestionFlow, flowQuestions };
