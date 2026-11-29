// The block's fixtures: the signed-in account, its notification
// preferences and sessions, the checks the forms run, and the stand-ins for
// the app's requests. No network: the app replaces `saveProfile`,
// `changePassword`, `enableTwoFactor`, `revokeSession` and `deleteAccount`
// with its own.

export type Profile = { name: string; email: string; bio: string };

export const PROFILE: Profile = {
    name: "Ada Lovelace",
    email: "ada@example.com",
    bio: "Writes the first programs for the Analytical Engine.",
};

export type Preference = {
    id: string;
    label: string;
    description: string;
    on: boolean;
};

export const PREFERENCES: Preference[] = [
    {
        id: "mentions",
        label: "Mentions",
        description: "When someone mentions you in a comment.",
        on: true,
    },
    {
        id: "comments",
        label: "Comments",
        description: "Replies on the documents you follow.",
        on: true,
    },
    {
        id: "digest",
        label: "Weekly digest",
        description: "A summary of the workspace every Monday.",
        on: false,
    },
    {
        id: "product",
        label: "Product news",
        description: "New features and changes, a few times a year.",
        on: false,
    },
];

export type Session = {
    id: string;
    device: string;
    place: string;
    seen: string;
    kind: "laptop" | "phone";
    current: boolean;
};

export const SESSIONS: Session[] = [
    {
        id: "s1",
        device: "MacBook Pro",
        place: "London",
        seen: "Active now",
        kind: "laptop",
        current: true,
    },
    {
        id: "s2",
        device: "iPhone",
        place: "London",
        seen: "Two hours ago",
        kind: "phone",
        current: false,
    },
    {
        id: "s3",
        device: "Windows desktop",
        place: "Manchester",
        seen: "Three days ago",
        kind: "laptop",
        current: false,
    },
];

/** The key an authenticator app is given, shown while 2FA is set up. */
export const SETUP_KEY = "JBSW Y3DP EHPK 3PXP";
export const CODE_LENGTH = 6;
/** The largest photo the profile takes, in megabytes. */
export const PHOTO_MB = 2;
/** The phrase typed to confirm the account's deletion. */
export const DELETE_PHRASE = "delete my account";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function profileErrors(profile: Profile) {
    const errors: Partial<Record<keyof Profile, string>> = {};
    if (!profile.name.trim()) errors.name = "Enter your name.";
    if (!profile.email.trim()) errors.email = "Enter your email.";
    else if (!EMAIL.test(profile.email.trim()))
        errors.email = "Enter a valid email address.";
    if (profile.bio.length > 160) errors.bio = "Keep it under 160 characters.";
    return errors;
}

export type PasswordDraft = { current: string; next: string; confirm: string };

export const PASSWORD_HINT =
    "At least eight characters, with a number and a capital letter.";

export function passwordErrors(draft: PasswordDraft) {
    const errors: Partial<Record<keyof PasswordDraft, string>> = {};
    if (!draft.current) errors.current = "Enter your current password.";
    if (
        draft.next.length < 8 ||
        !/\d/.test(draft.next) ||
        !/[A-Z]/.test(draft.next)
    )
        errors.next = PASSWORD_HINT;
    else if (draft.next === draft.current)
        errors.next = "Choose a password you have not used here.";
    if (!errors.next && draft.confirm !== draft.next)
        errors.confirm = "The passwords do not match.";
    return errors;
}

const wait = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Stands in for the app's request that saves the profile. */
export function saveProfile(_profile: Profile, _avatar: File | null) {
    return wait(500);
}

/** Stands in for the app's request that changes the password. */
export function changePassword(_draft: PasswordDraft) {
    return wait(500);
}

/** Stands in for the app's check of the authenticator's first code. */
export function enableTwoFactor(_code: string) {
    return wait(500);
}

/** Stands in for the app's request that signs a session out. */
export function revokeSession(_id: string) {
    return wait(300);
}

/** Stands in for the app's request that deletes the account. */
export function deleteAccount() {
    return wait(600);
}
