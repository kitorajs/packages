import { Member, Permission, Role } from "./roles.js";
//#region src/core/fake-team.d.ts
/** Demo permission catalog: fifteen permissions in five groups, with `requires` dependencies. */
export declare const FAKE_PERMISSIONS: readonly Permission[];
/** Demo roles over {@link FAKE_PERMISSIONS}: a locked Owner, Admin, Member, Billing and Viewer. */
export declare const FAKE_ROLES: readonly Role[];
/** 26 named members plus two pending invites; Ada is "you" and the owner, Grace the second owner. */
export declare function fakeTeamMembers(now?: number): Member[];
//#endregion