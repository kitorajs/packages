"use client";
import { Component, createContext, lazy, useContext, useEffect, useRef } from "react";
import { Fragment as Fragment$1, jsx } from "react/jsx-runtime";
//#region src/react/lifecycle.tsx
/** Every panel event type (DK88). */
const PANEL_EVENT_TYPES = [
	"shown",
	"hidden",
	"active",
	"inactive",
	"resized",
	"moved"
];
function createPanelEvents(forward) {
	const listeners = /* @__PURE__ */ new Set();
	return {
		emit(event) {
			for (const listener of listeners) listener(event);
			forward(event);
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => void listeners.delete(listener);
		}
	};
}
const PanelEventsContext = /* @__PURE__ */ createContext(null);
/** Calls `listener` for each event of the panel this content renders in (DK88). The latest listener is used; it never re-subscribes. */
function usePanelEvent(listener) {
	const events = useContext(PanelEventsContext);
	const latest = useRef(listener);
	useEffect(() => {
		latest.current = listener;
	});
	useEffect(() => events ? events.subscribe((e) => latest.current(e)) : void 0, [events]);
}
const sameLocation = (a, b) => a.type === "group" ? b.type === "group" && a.group === b.group : b.type === "border" && a.side === b.side;
/** Emits shown / hidden / active / inactive / moved when they change between commits (DK88). */
function usePanelTransitions(events, panel, isVisible, isActive, location) {
	const previous = useRef(null);
	useEffect(() => {
		const before = previous.current;
		previous.current = {
			visible: isVisible,
			active: isActive,
			location
		};
		if (!before) {
			if (isActive) events.emit({
				type: "active",
				panel
			});
			if (isVisible) events.emit({
				type: "shown",
				panel
			});
			return;
		}
		if (!sameLocation(before.location, location)) events.emit({
			type: "moved",
			panel,
			from: before.location,
			to: location
		});
		if (before.active !== isActive) events.emit({
			type: isActive ? "active" : "inactive",
			panel
		});
		if (before.visible !== isVisible) events.emit({
			type: isVisible ? "shown" : "hidden",
			panel
		});
	}, [
		events,
		panel,
		isVisible,
		isActive,
		location
	]);
}
/**
* One error boundary per panel (DK89): a panel that throws shows the
* `PanelError` part with a retry, and every other panel keeps working.
* React has no hook for this, so it is the one class component in the kit.
*/
var PanelErrorBoundary = class extends Component {
	state = {
		error: null,
		failed: false,
		attempt: 0
	};
	static getDerivedStateFromError(error) {
		return {
			error,
			failed: true
		};
	}
	retry = () => this.setState((s) => ({
		error: null,
		failed: false,
		attempt: s.attempt + 1
	}));
	render() {
		const { PanelError } = this.props.parts;
		if (this.state.failed) return /* @__PURE__ */ jsx(PanelError, {
			panel: this.props.panel,
			error: this.state.error,
			retry: this.retry
		});
		return /* @__PURE__ */ jsx(PanelAttempt, { children: this.props.children }, this.state.attempt);
	}
};
function PanelAttempt({ children }) {
	return /* @__PURE__ */ jsx(Fragment$1, { children });
}
/**
* An async panel (DK90): the component's code loads on first mount, and the
* dock shows the `PanelPending` part until it arrives. Use it as a registry
* entry's `component`: `{ component: lazyPanel(() => import("./chart")) }`.
*/
function lazyPanel(load) {
	const Lazy = lazy(load);
	return function LazyPanel(props) {
		return /* @__PURE__ */ jsx(Lazy, { ...props });
	};
}
//#endregion
export { PANEL_EVENT_TYPES, PanelErrorBoundary, PanelEventsContext, createPanelEvents, lazyPanel, usePanelEvent, usePanelTransitions };
