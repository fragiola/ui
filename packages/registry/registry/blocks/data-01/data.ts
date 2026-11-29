// The block's fixtures: the workspace's users, their roles and statuses,
// the check the edit form runs, and the stand-ins for the app's requests.
// No network: the app replaces `saveUser` and `removeUsers` with its own.

export const ROLES = ["Owner", "Admin", "Member", "Viewer"] as const;
export const STATUSES = ["Active", "Invited", "Suspended"] as const;

export type Role = (typeof ROLES)[number];
export type Status = (typeof STATUSES)[number];

export type User = {
    id: number;
    name: string;
    email: string;
    role: Role;
    status: Status;
    /** minutes since they were last seen; `null`: never */
    lastSeen: number | null;
};

/** What the edit form writes: a user without the fields the app keeps. */
export type UserDraft = Pick<User, "name" | "email" | "role">;

const FIRST = [
    "Ada",
    "Grace",
    "Alan",
    "Edsger",
    "Barbara",
    "Donald",
    "Frances",
    "Ken",
    "Margaret",
    "Dennis",
    "Radia",
    "John",
];
const LAST = [
    "Lovelace",
    "Hopper",
    "Turing",
    "Dijkstra",
    "Liskov",
    "Knuth",
    "Allen",
    "Thompson",
    "Hamilton",
    "Ritchie",
    "Perlman",
    "Backus",
];
const SEEN = [0, 5, 60, 1440, 4320, 10080];

export const USERS: User[] = Array.from({ length: 64 }, (_, i) => {
    const first = FIRST[i % FIRST.length] ?? "";
    const last = LAST[(i * 5) % LAST.length] ?? "";
    const status =
        i === 0 ? "Active" : STATUSES[i % 5 === 3 ? 1 : i % 9 === 4 ? 2 : 0];
    return {
        id: i + 1,
        name: `${first} ${last}`,
        email: `${first}.${last}${i > 11 ? i : ""}@example.com`.toLowerCase(),
        role:
            i === 0
                ? "Owner"
                : (ROLES[1 + ((i * 2 + (i >> 2)) % 3)] ?? "Member"),
        status: status ?? "Active",
        lastSeen: status === "Invited" ? null : (SEEN[i % SEEN.length] ?? 0),
    };
});

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Each field's problem, by field name; empty when the draft is valid. */
export function validateUser(
    draft: UserDraft,
    others: readonly User[],
): Partial<Record<keyof UserDraft, string>> {
    const errors: Partial<Record<keyof UserDraft, string>> = {};
    if (!draft.name.trim()) errors.name = "Enter a name.";
    const email = draft.email.trim().toLowerCase();
    if (!email) errors.email = "Enter an email.";
    else if (!EMAIL.test(email)) errors.email = "Enter a valid email address.";
    else if (others.some((user) => user.email === email))
        errors.email = "Someone already uses this email.";
    return errors;
}

/** Stands in for the app's request that saves a user. */
export function saveUser(_draft: UserDraft): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 400));
}

/** Stands in for the app's request that removes users. */
export function removeUsers(_ids: readonly number[]): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 300));
}
