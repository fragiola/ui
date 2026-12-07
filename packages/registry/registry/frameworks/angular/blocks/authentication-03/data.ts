import {
    LucideBuilding2,
    type LucideIconInput,
    LucideKeyRound,
} from "@lucide/angular";

// The block's fixtures: the other ways in, the rules a password must meet
// (the checklist under the field reads them live), and the checks the form
// runs before it creates the account. No network: the app replaces
// `createAccount` with its own.

export type Provider = { id: string; label: string; icon: LucideIconInput };

export const PROVIDERS: Provider[] = [
    { id: "sso", label: "Single sign-on", icon: LucideBuilding2 },
    { id: "passkey", label: "Passkey", icon: LucideKeyRound },
];

export type PasswordRule = {
    id: string;
    label: string;
    test: (password: string) => boolean;
};

export const PASSWORD_RULES: PasswordRule[] = [
    {
        id: "length",
        label: "Eight or more characters",
        test: (password) => password.length >= 8,
    },
    {
        id: "case",
        label: "Upper and lower case letters",
        test: (password) => /[a-z]/.test(password) && /[A-Z]/.test(password),
    },
    {
        id: "number",
        label: "A number",
        test: (password) => /\d/.test(password),
    },
    {
        id: "symbol",
        label: "A symbol, such as ! or #",
        test: (password) => /[^a-zA-Z\d\s]/.test(password),
    },
];

export type SignUpValues = {
    name: string;
    email: string;
    password: string;
    terms: boolean;
};
export type SignUpErrors = Partial<Record<keyof SignUpValues, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateSignUp({
    name,
    email,
    password,
    terms,
}: SignUpValues): SignUpErrors {
    const errors: SignUpErrors = {};
    if (!name.trim()) errors.name = "Enter your name.";
    if (!email.trim()) errors.email = "Enter your email.";
    else if (!EMAIL.test(email.trim()))
        errors.email = "Enter a valid email address.";
    if (!PASSWORD_RULES.every((rule) => rule.test(password)))
        errors.password = "Choose a password that meets every rule.";
    if (!terms) errors.terms = "Accept the terms to create an account.";
    return errors;
}

/** Stands in for the app's request: resolves after a short delay. */
export function createAccount(_values: SignUpValues): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 600));
}
