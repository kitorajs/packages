//#region src/core/flow.ts
/** Every screen of the auth journey, in order. */
const AUTH_VIEWS = [
	"sign-in",
	"sign-up",
	"forgot",
	"reset",
	"mfa",
	"verify-email",
	"done"
];
/** Where the journey starts: the sign-in screen. */
const INITIAL_AUTH_FLOW = { view: "sign-in" };
/** The next flow state after `event`; events that do not apply to the current screen leave it unchanged. */
function authFlowReducer(state, event) {
	switch (event.type) {
		case "go": return {
			view: event.view,
			email: event.email
		};
		case "open-reset": return {
			view: "reset",
			token: event.token
		};
		case "mfa-required": return state.view === "sign-in" ? {
			view: "mfa",
			challenge: event.challenge,
			email: event.email
		} : state;
		case "signed-in": return {
			view: "done",
			user: event.user
		};
		case "signed-up": return event.verifyEmail ? {
			view: "verify-email",
			email: event.user.email,
			user: event.user
		} : {
			view: "done",
			user: event.user
		};
		case "email-verified": return state.view === "verify-email" ? {
			view: "done",
			user: {
				...state.user,
				emailVerified: true
			}
		} : state;
		case "password-reset": return { view: "sign-in" };
		case "sign-out": return INITIAL_AUTH_FLOW;
	}
}
//#endregion
export { AUTH_VIEWS, INITIAL_AUTH_FLOW, authFlowReducer };
