//#region src/core/fake-team.ts
/** Demo permission catalog: fifteen permissions in five groups, with `requires` dependencies. */
const FAKE_PERMISSIONS = [
	{
		id: "projects.view",
		label: "View projects",
		group: "Projects"
	},
	{
		id: "projects.create",
		label: "Create projects",
		group: "Projects",
		requires: ["projects.view"]
	},
	{
		id: "projects.edit",
		label: "Edit projects",
		group: "Projects",
		requires: ["projects.view"]
	},
	{
		id: "projects.delete",
		label: "Delete projects",
		group: "Projects",
		description: "Deleting a project removes its tasks, files and history after 30 days.",
		requires: ["projects.edit"]
	},
	{
		id: "members.view",
		label: "View members",
		group: "Members"
	},
	{
		id: "members.invite",
		label: "Invite members",
		group: "Members",
		requires: ["members.view"]
	},
	{
		id: "members.manage",
		label: "Change roles and remove",
		group: "Members",
		description: "Includes suspending members and revoking invites.",
		requires: ["members.invite"]
	},
	{
		id: "billing.view",
		label: "View invoices",
		group: "Billing"
	},
	{
		id: "billing.manage",
		label: "Manage plan and payment",
		group: "Billing",
		description: "Change plan, seats and payment method.",
		requires: ["billing.view"]
	},
	{
		id: "integrations.view",
		label: "View integrations",
		group: "Integrations"
	},
	{
		id: "integrations.manage",
		label: "Connect and configure",
		group: "Integrations",
		requires: ["integrations.view"]
	},
	{
		id: "integrations.api",
		label: "Create API keys",
		group: "Integrations",
		description: "Keys act with the creator's permissions.",
		requires: ["integrations.view"]
	},
	{
		id: "security.audit",
		label: "View audit log",
		group: "Security"
	},
	{
		id: "security.sso",
		label: "Configure SSO",
		group: "Security",
		description: "SAML and SCIM settings for the whole workspace.",
		requires: ["security.audit"]
	},
	{
		id: "security.policies",
		label: "Edit security policies",
		group: "Security",
		description: "Two-step enforcement, session length, allowed domains.",
		requires: ["security.audit"]
	}
];
const all = FAKE_PERMISSIONS.map((p) => p.id);
/** Demo roles over {@link FAKE_PERMISSIONS}: a locked Owner, Admin, Member, Billing and Viewer. */
const FAKE_ROLES = [
	{
		id: "owner",
		name: "Owner",
		description: "Full access, cannot be changed",
		permissions: all,
		builtIn: true,
		locked: true
	},
	{
		id: "admin",
		name: "Admin",
		permissions: all.filter((p) => p !== "billing.manage"),
		builtIn: true
	},
	{
		id: "member",
		name: "Member",
		permissions: [
			"projects.view",
			"projects.create",
			"projects.edit",
			"members.view",
			"integrations.view"
		],
		builtIn: true
	},
	{
		id: "billing",
		name: "Billing",
		permissions: [
			"billing.view",
			"billing.manage",
			"members.view"
		]
	},
	{
		id: "viewer",
		name: "Viewer",
		permissions: ["projects.view", "members.view"],
		builtIn: true
	}
];
const NAMES = [
	"Ada Lovelace",
	"Grace Hopper",
	"Alan Turing",
	"Katherine Johnson",
	"Linus Torvalds",
	"Margaret Hamilton",
	"Dennis Ritchie",
	"Barbara Liskov",
	"Ken Thompson",
	"Frances Allen",
	"Donald Knuth",
	"Radia Perlman",
	"Tim Berners-Lee",
	"Hedy Lamarr",
	"John McCarthy",
	"Adele Goldberg",
	"Edsger Dijkstra",
	"Jean Bartik",
	"Guido van Rossum",
	"Shafi Goldwasser",
	"Bjarne Stroustrup",
	"Sophie Wilson",
	"Vint Cerf",
	"Annie Easley",
	"Leslie Lamport",
	"Mary Kenneth Keller"
];
const ROLE_CYCLE = [
	"admin",
	"member",
	"member",
	"member",
	"viewer",
	"member",
	"billing",
	"member",
	"viewer",
	"member"
];
const MIN = 6e4;
const DAY = 1440 * MIN;
/** 26 named members plus two pending invites; Ada is "you" and the owner, Grace the second owner. */
function fakeTeamMembers(now = Date.now()) {
	return [
		...NAMES.map((name, i) => {
			const slug = name.toLowerCase().replace(/[^a-z]+/g, ".");
			return {
				id: `mem_${i + 1}`,
				name,
				email: `${slug}@acme.dev`,
				roleId: i < 2 ? "owner" : ROLE_CYCLE[i % ROLE_CYCLE.length] ?? "member",
				status: i === 17 || i === 23 ? "suspended" : "active",
				lastSeenAt: now - i * i * 37 * MIN % (40 * DAY),
				you: i === 0 || void 0
			};
		}),
		{
			id: "mem_inv_1",
			name: "jordan",
			email: "jordan@acme.dev",
			roleId: "member",
			status: "invited",
			lastSeenAt: now - 2 * DAY
		},
		{
			id: "mem_inv_2",
			name: "sam.contractor",
			email: "sam@contractor.io",
			roleId: "viewer",
			status: "invited",
			lastSeenAt: now - 5 * DAY
		}
	];
}
//#endregion
export { FAKE_PERMISSIONS, FAKE_ROLES, fakeTeamMembers };
