"use client";
import { cn } from "./utils.js";
import { useLabelableContext } from "@kitora/primitives/react";
import * as React from "react";
//#region src/choice-label.ts
/** Ids for a choice control with an optional label and description. */
function useChoiceIds(id, hasLabel, hasDescription, ownDescribedBy, ownLabelledBy) {
	const generatedId = React.useId();
	const descriptionId = `${generatedId}-description`;
	const { getDescriptionProps, controlId: scopeControlId } = useLabelableContext();
	const fieldDescribedBy = getDescriptionProps()["aria-describedby"];
	const describedBy = hasDescription ? [
		fieldDescribedBy,
		ownDescribedBy,
		descriptionId
	].filter(Boolean).join(" ") : void 0;
	const controlId = id ?? (hasLabel ? `${generatedId}-control` : void 0);
	return {
		controlId,
		descriptionId: hasDescription ? descriptionId : void 0,
		describedBy,
		labelledBy: hasLabel && controlId && scopeControlId === void 0 && ownLabelledBy === void 0 ? `${controlId}-label` : void 0
	};
}
/** The wrapper with the control, its label and its description. */
function renderChoiceLabel(args) {
	const { slot, control, controlId, descriptionId, labelledBy, label, description, wrapperClassName, labelClassName, descriptionClassName, labelPosition = "end" } = args;
	const start = labelPosition === "start";
	const labelElement = label === void 0 ? null : React.createElement("label", {
		"data-slot": `${slot}-label`,
		id: labelledBy,
		htmlFor: controlId,
		className: cn("cursor-default text-[13px] leading-none select-none peer-data-disabled:opacity-50", description === void 0 && start && "order-first", labelClassName)
	}, label);
	if (description === void 0) return React.createElement("span", {
		"data-slot": `${slot}-field`,
		"data-label-position": start ? "start" : void 0,
		className: cn("inline-flex items-center gap-2", wrapperClassName)
	}, control, labelElement);
	const descriptionElement = React.createElement("span", {
		id: descriptionId,
		"data-slot": `${slot}-description`,
		className: cn("text-xs leading-snug text-muted-foreground", descriptionClassName)
	}, description);
	const content = React.createElement("span", {
		"data-slot": `${slot}-content`,
		className: cn("flex min-w-0 flex-col gap-1 pt-0.5 peer-data-disabled:[&>label]:opacity-50", start && "order-first")
	}, labelElement, descriptionElement);
	return React.createElement("span", {
		"data-slot": `${slot}-field`,
		"data-label-position": start ? "start" : void 0,
		className: cn("inline-flex items-start gap-2", wrapperClassName)
	}, control, content);
}
//#endregion
export { renderChoiceLabel, useChoiceIds };
