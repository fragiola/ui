import {
    LucideBuilding2,
    type LucideIconInput,
    LucideKeyRound,
} from "@lucide/angular";

// The block's fixtures: the other ways in, the checks the form runs before
// it signs in, and the cover's copy. No network: the app replaces `signIn`
// with its own.

export type Provider = { id: string; label: string; icon: LucideIconInput };

export const PROVIDERS: Provider[] = [
    { id: "sso", label: "Single sign-on", icon: LucideBuilding2 },
    { id: "passkey", label: "Passkey", icon: LucideKeyRound },
];

export type SignInValues = { email: string; password: string };
export type SignInErrors = Partial<Record<keyof SignInValues, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateSignIn({
    email,
    password,
}: SignInValues): SignInErrors {
    const errors: SignInErrors = {};
    if (!email) errors.email = "Enter your email.";
    else if (!EMAIL.test(email)) errors.email = "Enter a valid email address.";
    if (!password) errors.password = "Enter your password.";
    return errors;
}

/** Stands in for the app's request: resolves after a short delay. */
export function signIn(_values: SignInValues): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 600));
}

export const TESTIMONIAL = {
    quote: "We moved every team onto one workspace in a week. Signing in is the only part nobody has asked about since.",
    name: "Priya Raman",
    role: "Head of Operations, Acme",
};

export const HIGHLIGHTS = [
    "One account for every workspace",
    "Single sign-on and passkeys",
    "Sessions you can end from anywhere",
];
