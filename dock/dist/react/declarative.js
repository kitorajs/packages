import { Children, isValidElement } from "react";
//#region src/react/declarative.tsx
/** A border along one side. Renders nothing; read by `<Dock>`. */
function DockBorder(_props) {
	return null;
}
/** A row or column of groups and splits. Renders nothing; read by `<Dock>`. */
function DockSplit(_props) {
	return null;
}
/** A tab group. Renders nothing; read by `<Dock>`. */
function DockGroup(_props) {
	return null;
}
/** A panel in a group. Renders nothing; read by `<Dock>`. */
function DockPanel(_props) {
	return null;
}
function paneProps(p) {
	return {
		minPx: p.minPx,
		maxPx: p.maxPx,
		priority: p.priority,
		collapsible: p.collapsible,
		collapsedPx: p.collapsedPx
	};
}
function panelsOf(children) {
	return Children.toArray(children).flatMap((child) => {
		if (!isValidElement(child) || child.type !== DockPanel) return [];
		const { id, component, ...rest } = child.props;
		return [{
			id,
			component: component ?? id,
			...rest
		}];
	});
}
function specOf(child) {
	if (isValidElement(child) && child.type === DockSplit) {
		const { orientation, size, collapsed, children } = child.props;
		const inner = Children.toArray(children).flatMap((c) => {
			const spec = specOf(c);
			return spec ? [spec] : [];
		});
		return {
			...paneProps(child.props),
			orientation,
			size,
			collapsed,
			children: inner
		};
	}
	if (isValidElement(child) && child.type === DockGroup) {
		const { id, size, collapsed, locked, keepWhenEmpty, tabPosition, active, children } = child.props;
		return {
			...paneProps(child.props),
			id,
			size,
			collapsed,
			locked,
			keepWhenEmpty,
			tabPosition,
			active,
			panels: panelsOf(children)
		};
	}
	return null;
}
/** The borders described by `<DockBorder>` children (DK47). */
function layoutExtrasFrom(children) {
	const borders = {};
	for (const child of Children.toArray(children)) {
		if (!isValidElement(child) || child.type !== DockBorder) continue;
		const { side, open, sizePx } = child.props;
		borders[side] = {
			panels: panelsOf(child.props.children),
			open,
			sizePx
		};
	}
	return Object.keys(borders).length > 0 ? { borders } : {};
}
/** The layout spec described by `<Dock>`'s JSX children; null when they describe none. */
function layoutSpecFrom(children) {
	const specs = Children.toArray(children).flatMap((c) => {
		const spec = specOf(c);
		return spec ? [spec] : [];
	});
	if (specs.length === 0) return null;
	return specs.length === 1 ? specs[0] ?? null : {
		orientation: "horizontal",
		children: specs
	};
}
//#endregion
export { DockBorder, DockGroup, DockPanel, DockSplit, layoutExtrasFrom, layoutSpecFrom };
