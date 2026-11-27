"use client";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/panel-error-boundary.tsx
/**
* Per-panel error boundary. One bad panel must not crash the dock.
*
* Catches render-time errors inside a Tabster panel; renders a small
* fallback with the message + a Reset button that re-mounts the panel
* subtree. Caller can override the fallback via `panelErrorFallback`
* on `<Tabster>`.
*/
var TabsterPanelErrorBoundary = class extends React.Component {
	state = {
		error: null,
		nonce: 0
	};
	static getDerivedStateFromError(error) {
		return { error };
	}
	componentDidCatch(error, info) {
		console.error(`[Tabster] panel "${this.props.panelId}" threw:`, error, info.componentStack);
	}
	reset = () => {
		this.setState((prev) => ({
			error: null,
			nonce: prev.nonce + 1
		}));
	};
	render() {
		const { error, nonce } = this.state;
		if (error) {
			const info = {
				error,
				reset: this.reset,
				panelId: this.props.panelId
			};
			if (this.props.fallback) return this.props.fallback(info);
			return /* @__PURE__ */ jsx(DefaultFallback, { ...info });
		}
		return /* @__PURE__ */ jsx(React.Fragment, { children: this.props.children }, nonce);
	}
};
function DefaultFallback({ error, reset, panelId }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex h-full flex-col items-start gap-3 overflow-auto bg-background p-4 text-[12px]",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "font-medium text-destructive",
				children: [
					"Panel ",
					/* @__PURE__ */ jsx("code", {
						className: "font-mono",
						children: panelId
					}),
					" crashed"
				]
			}),
			/* @__PURE__ */ jsx("pre", {
				className: "max-w-full overflow-auto rounded border border-border bg-surface-1 px-2 py-1 font-mono text-[11px] text-muted-foreground",
				children: error.message
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: reset,
				className: "rounded border border-border bg-surface-1 px-2 py-1 text-[11px] hover:bg-muted",
				children: "Reset panel"
			})
		]
	});
}
//#endregion
export { TabsterPanelErrorBoundary };
