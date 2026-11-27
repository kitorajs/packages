import { seededRandom } from "./random.js";
import { generateBackupCodes, normalizeBackupCode } from "./backup-codes.js";
import { fail, ok, okVoid } from "./errors.js";
import { generateTotpSecret, totpUri } from "./totp.js";
//#region src/core/fake.ts
/** The credentials and codes the fakes accept, so a demo can print them. */
const FAKE_AUTH = {
	password: "Analytical-1843",
	/** Signs in straight away. */
	email: "ada@example.com",
	/** Has two-step verification on. */
	mfaEmail: "grace@example.com",
	/** Always locked. */
	lockedEmail: "locked@example.com",
	/** Already registered (sign-up fails). */
	takenEmail: "taken@example.com",
	/** The one valid OTP for 2FA, email verification and TOTP setup. */
	code: "123456",
	/** A reset token that has expired. */
	expiredToken: "expired",
	/** Wrong passwords allowed before `rate-limited`. */
	maxAttempts: 5
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
function userFor(email) {
	const local = email.split("@")[0] ?? "user";
	const name = local.charAt(0).toUpperCase() + local.slice(1);
	return {
		id: `usr_${local}`,
		name: email === FAKE_AUTH.email ? "Ada Lovelace" : email === FAKE_AUTH.mfaEmail ? "Grace Hopper" : name,
		email,
		emailVerified: true
	};
}
/** An in-memory `AuthAdapter` for demos and tests; accepts the {@link FAKE_AUTH} credentials and exposes the backup codes it made. */
function createFakeAuthAdapter(options = {}) {
	const latency = options.latency ?? 600;
	const random = options.random ?? seededRandom(7);
	const backupCodes = generateBackupCodes(random, { count: 10 });
	const used = /* @__PURE__ */ new Set();
	let failures = 0;
	const challenge = {
		id: "chl_1",
		methods: [
			"totp",
			"sms",
			"backup"
		],
		destinations: { sms: "+1 ••• ••• 0142" }
	};
	const registered = /* @__PURE__ */ new Set([
		FAKE_AUTH.email,
		FAKE_AUTH.mfaEmail,
		FAKE_AUTH.takenEmail
	]);
	let pending = FAKE_AUTH.mfaEmail;
	const call = async (fn) => {
		await wait(latency);
		return fn();
	};
	return {
		backupCodes,
		signInWithPassword: ({ email, password }) => call(() => {
			const e = email.trim().toLowerCase();
			if (e === FAKE_AUTH.lockedEmail) return fail("account-locked");
			if (failures >= FAKE_AUTH.maxAttempts) return fail("rate-limited", { retryAfter: 30 });
			if (!registered.has(e) || password !== FAKE_AUTH.password) {
				failures++;
				return fail("invalid-credentials", { field: "password" });
			}
			failures = 0;
			pending = e;
			return ok(e === FAKE_AUTH.mfaEmail ? {
				status: "mfa-required",
				challenge
			} : {
				status: "signed-in",
				user: userFor(e)
			});
		}),
		sendMagicLink: ({ email }) => call(() => ok({ sentTo: email.trim().toLowerCase() })),
		signInWithOAuth: ({ provider }) => call(() => ok({
			status: "signed-in",
			user: {
				...userFor(FAKE_AUTH.email),
				id: `usr_${provider}`
			}
		})),
		signUp: ({ name, email }) => call(() => {
			const e = email.trim().toLowerCase();
			if (registered.has(e)) return fail("email-taken", { field: "email" });
			registered.add(e);
			return ok({
				user: {
					...userFor(e),
					name,
					emailVerified: false
				},
				verifyEmail: true
			});
		}),
		requestPasswordReset: () => call(() => okVoid),
		resetPassword: ({ token }) => call(() => token === FAKE_AUTH.expiredToken ? fail("expired") : okVoid),
		verifyMfa: ({ method, code }) => call(() => {
			if (method === "backup") {
				const n = normalizeBackupCode(code);
				const hit = backupCodes.find((c) => normalizeBackupCode(c) === n);
				if (!hit || used.has(hit)) return fail("invalid-code", { field: "code" });
				used.add(hit);
				return ok({ user: userFor(pending) });
			}
			return code === FAKE_AUTH.code ? ok({ user: userFor(pending) }) : fail("invalid-code", { field: "code" });
		}),
		resendCode: () => call(() => ok({ cooldown: 30 })),
		verifyEmail: ({ code }) => call(() => code === FAKE_AUTH.code ? okVoid : fail("invalid-code", { field: "code" }))
	};
}
/** Demo sessions relative to `now`. */
function fakeSessions(now) {
	const min = 6e4;
	const day = 1440 * min;
	return [
		{
			id: "ses_1",
			device: "desktop",
			browser: "Chrome 141",
			os: "macOS",
			location: "Bengaluru, IN",
			ip: "103.21.58.4",
			lastActiveAt: now,
			createdAt: now - 3 * day,
			current: true
		},
		{
			id: "ses_2",
			device: "mobile",
			browser: "Safari",
			os: "iOS 26",
			location: "Bengaluru, IN",
			ip: "103.21.58.9",
			lastActiveAt: now - 42 * min,
			createdAt: now - 20 * day
		},
		{
			id: "ses_3",
			device: "desktop",
			browser: "Firefox 144",
			os: "Windows 11",
			location: "Berlin, DE",
			ip: "85.214.132.7",
			lastActiveAt: now - 2 * day,
			createdAt: now - 40 * day
		},
		{
			id: "ses_4",
			device: "tablet",
			browser: "Safari",
			os: "iPadOS 26",
			location: "London, GB",
			ip: "81.2.69.160",
			lastActiveAt: now - 9 * day,
			createdAt: now - 90 * day
		}
	];
}
/** An in-memory `AccountAdapter` for `user`, with fake sessions, connections and two-factor setup, for demos and tests. */
function createFakeAccountAdapter(user, options = {}) {
	const latency = options.latency ?? 600;
	const random = options.random ?? seededRandom(11);
	const now = options.now ?? Date.now;
	let current = user;
	let sessions = fakeSessions(now());
	const day = 864e5;
	let connections = [
		{
			provider: "google",
			handle: user.email,
			connectedAt: now() - 120 * day
		},
		{
			provider: "github",
			handle: "adalovelace",
			connectedAt: now() - 30 * day
		},
		{ provider: "microsoft" },
		{ provider: "apple" }
	];
	let enrollment = null;
	const call = async (fn) => {
		await wait(latency);
		return fn();
	};
	return {
		updateProfile: (input) => call(() => {
			current = {
				...current,
				...input
			};
			return ok(current);
		}),
		changeEmail: ({ email, password }) => call(() => password !== FAKE_AUTH.password ? fail("invalid-credentials", {
			field: "password",
			message: "That password isn't right."
		}) : ok({ pending: email })),
		changePassword: ({ current: pw }) => call(() => pw !== FAKE_AUTH.password ? fail("invalid-credentials", {
			field: "current",
			message: "Your current password isn't right."
		}) : okVoid),
		listSessions: () => call(() => ok(sessions)),
		revokeSession: ({ id }) => call(() => {
			sessions = sessions.filter((s) => s.id !== id || s.current);
			return okVoid;
		}),
		revokeOtherSessions: () => call(() => {
			const revoked = sessions.filter((s) => !s.current).length;
			sessions = sessions.filter((s) => s.current);
			return ok({ revoked });
		}),
		listConnections: () => call(() => ok(connections)),
		connect: ({ provider }) => call(() => {
			const linked = {
				provider,
				handle: current.email,
				connectedAt: now()
			};
			connections = connections.map((c) => c.provider === provider ? linked : c);
			return ok(linked);
		}),
		disconnect: ({ provider }) => call(() => {
			if (connections.filter((c) => c.handle).length <= 1) return fail("forbidden", { message: "Keep at least one way to sign in." });
			connections = connections.map((c) => c.provider === provider ? { provider } : c);
			return okVoid;
		}),
		startTotpSetup: () => call(() => {
			const secret = generateTotpSecret(random);
			enrollment = { secret };
			return ok({
				secret,
				uri: totpUri({
					secret,
					issuer: "Acme",
					account: current.email
				})
			});
		}),
		confirmTotpSetup: ({ code }) => call(() => enrollment && code === FAKE_AUTH.code ? ok({ backupCodes: generateBackupCodes(random) }) : fail("invalid-code", { field: "code" })),
		disableTotp: ({ password }) => call(() => password === FAKE_AUTH.password ? okVoid : fail("invalid-credentials", { field: "password" })),
		regenerateBackupCodes: () => call(() => ok({ backupCodes: generateBackupCodes(random) }))
	};
}
/** An in-memory `TeamAdapter` seeded with `seed` members, for demos and tests of the team screens. */
function createFakeTeamAdapter(seed, options = {}) {
	const latency = options.latency ?? 500;
	const now = options.now ?? Date.now;
	let members = [...seed];
	let nextId = members.length + 1;
	const call = async (fn) => {
		await wait(latency);
		return fn();
	};
	return {
		listMembers: () => call(() => ok(members)),
		updateMemberRole: ({ memberId, roleId }) => call(() => {
			const m = members.find((x) => x.id === memberId);
			if (!m) return fail("not-found");
			const updated = {
				...m,
				roleId
			};
			members = members.map((x) => x.id === memberId ? updated : x);
			return ok(updated);
		}),
		removeMember: ({ memberId }) => call(() => {
			members = members.filter((m) => m.id !== memberId);
			return okVoid;
		}),
		invite: ({ emails, roleId }) => call(() => {
			const added = emails.map((email) => ({
				id: `mem_${nextId++}`,
				name: email.split("@")[0] ?? email,
				email,
				roleId,
				status: "invited",
				lastSeenAt: now()
			}));
			members = [...members, ...added];
			return ok(added);
		}),
		resendInvite: () => call(() => okVoid),
		saveRoles: () => call(() => okVoid)
	};
}
//#endregion
export { FAKE_AUTH, createFakeAccountAdapter, createFakeAuthAdapter, createFakeTeamAdapter, fakeSessions };
