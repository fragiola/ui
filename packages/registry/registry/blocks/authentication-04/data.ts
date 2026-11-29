// The block's fixtures: the address the code went to, the code's length,
// how long before another code may be sent, and the check the form runs.
// No network: the app replaces `verifyCode` and `sendCode` with its own.

export const DEFAULT_EMAIL = "ada@example.com";
export const CODE_LENGTH = 6;
export const RESEND_SECONDS = 30;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | undefined {
    if (!email) return "Enter your email.";
    if (!EMAIL.test(email)) return "Enter a valid email address.";
    return undefined;
}

/** Stands in for the app's request: resolves after a short delay. */
export function verifyCode(_code: string): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 600));
}

/** Stands in for the app's request that sends a new code. */
export function sendCode(_email: string): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 300));
}
