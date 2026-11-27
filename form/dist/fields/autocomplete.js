//#region src/fields/autocomplete.ts
/** The WHATWG autofill field names (canonical list for docs and pickers). */
const AUTOCOMPLETE_TOKENS = [
	"off",
	"on",
	"name",
	"honorific-prefix",
	"given-name",
	"additional-name",
	"family-name",
	"honorific-suffix",
	"nickname",
	"email",
	"username",
	"new-password",
	"current-password",
	"one-time-code",
	"organization-title",
	"organization",
	"street-address",
	"address-line1",
	"address-line2",
	"address-line3",
	"address-level4",
	"address-level3",
	"address-level2",
	"address-level1",
	"country",
	"country-name",
	"postal-code",
	"cc-name",
	"cc-given-name",
	"cc-additional-name",
	"cc-family-name",
	"cc-number",
	"cc-exp",
	"cc-exp-month",
	"cc-exp-year",
	"cc-csc",
	"cc-type",
	"transaction-currency",
	"transaction-amount",
	"language",
	"bday",
	"bday-day",
	"bday-month",
	"bday-year",
	"sex",
	"url",
	"photo",
	"tel",
	"tel-country-code",
	"tel-national",
	"tel-area-code",
	"tel-local",
	"tel-extension",
	"impp"
];
/** Address-group hint prefixes an address composite may carry (`section` prop). */
const ADDRESS_SECTIONS = ["shipping", "billing"];
/** The default token for a plain text input of HTML `type` (email → `email`, tel → `tel`, url → `url`); none for others. */
function defaultAutoComplete(type) {
	switch (type) {
		case "email": return "email";
		case "tel": return "tel";
		case "url": return "url";
		default: return;
	}
}
/** Prefix a token with an address section (`"shipping postal-code"`); unchanged without one. */
function inSection(token, section) {
	return section ? `${section} ${token}` : token;
}
//#endregion
export { ADDRESS_SECTIONS, AUTOCOMPLETE_TOKENS, defaultAutoComplete, inSection };
