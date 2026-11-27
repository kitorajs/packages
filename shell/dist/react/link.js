"use client";
import { createContext, useContext } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/link.tsx
/** The default renderer: a plain anchor. */
const defaultRenderLink = ({ children, ...props }) => /* @__PURE__ */ jsx("a", {
	...props,
	children
});
const LinkContext = /* @__PURE__ */ createContext(defaultRenderLink);
/** Provide a link renderer to every shell part below (AppShell does this from its `renderLink` prop). */
function ShellLinkProvider({ renderLink, children }) {
	const parent = useContext(LinkContext);
	return /* @__PURE__ */ jsx(LinkContext.Provider, {
		value: renderLink ?? parent,
		children
	});
}
/** The link renderer in scope; a part's own `renderLink` prop overrides it. */
function useShellLink(own) {
	const scoped = useContext(LinkContext);
	return own ?? scoped;
}
//#endregion
export { ShellLinkProvider, defaultRenderLink, useShellLink };
