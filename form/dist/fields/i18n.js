import { formatMessage } from "../core/messages.js";
//#region src/fields/i18n.ts
/**
* Pick the right plural form for `count` in `locale` (CLDR rules via
* Intl.PluralRules). `forms` must at least provide `other`; `{n}` in the chosen
* form is replaced with the count. An unknown locale falls back to `other`.
*
*   plural(1, { one: "{n} error", other: "{n} errors" })  // "1 error"
*   plural(3, { one: "{n} error", other: "{n} errors" })  // "3 errors"
*/
function plural(count, forms, locale = "en") {
	return formatMessage(forms, { n: count }, locale);
}
//#endregion
export { plural };
