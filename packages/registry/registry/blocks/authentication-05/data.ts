// The block's fixtures: what a new password must be, and the checks each
// step runs. No network: the app replaces `requestReset` and `resetPassword`
// with its own (the second one is what the link in the email opens).

export const PASSWORD_HINT =
    "Eight or more characters, including a letter and a digit.";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | undefined {
    if (!email) return "Enter your email.";
    if (!EMAIL.test(email)) return "Enter a valid email address.";
    return undefined;
}

export type NewPasswordErrors = { password?: string; confirm?: string };

export function validateNewPassword(
    password: string,
    confirm: string,
): NewPasswordErrors {
    const errors: NewPasswordErrors = {};
    if (!password) errors.password = "Enter a new password.";
    else if (
        password.length < 8 ||
        !/[a-zA-Z]/.test(password) ||
        !/\d/.test(password)
    )
        errors.password = PASSWORD_HINT;
    if (!confirm) errors.confirm = "Enter the password again.";
    else if (confirm !== password)
        errors.confirm = "The passwords do not match.";
    return errors;
}

/** Stands in for the app's request that emails a reset link. */
export function requestReset(_email: string): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 600));
}

/** Stands in for the app's request that sets the new password. */
export function resetPassword(_password: string): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 600));
}
