"use client";

import { CircleCheckIcon } from "lucide-react";
import { type FormEvent, useId, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { ProviderButtons } from "#/blocks/authentication-02/components/provider-buttons";
import {
    type SignInErrors,
    type SignInValues,
    signIn,
    validateSignIn,
} from "#/blocks/authentication-02/data";
import { Checkbox } from "#/ui/checkbox";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Link } from "#/ui/link";
import { PasswordInput } from "#/ui/password-input";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

// The form: email, password with its visibility toggle and the forgot link,
// remember me, then the other ways in. The form checks itself on submit
// (noValidate: the messages are the form's own, in its words), shows each
// error under its field (an invalid Field turns red by inheritance) and
// moves the focus to the first one. A valid submit waits on `signIn` and
// ends in a toast.
export function SignInForm({ labelledBy }: { labelledBy: string }) {
    const toasts = Toast.useToastManager<ToastData>();
    const emailId = useId();
    const passwordId = useId();
    const passwordErrorId = useId();
    const rememberId = useId();
    const [values, setValues] = useState<SignInValues>({
        email: "",
        password: "",
    });
    const [errors, setErrors] = useState<SignInErrors>({});
    const [pending, setPending] = useState(false);

    const change = (key: keyof SignInValues, value: string) => {
        setValues((current) => ({ ...current, [key]: value }));
        setErrors((current) => ({ ...current, [key]: undefined }));
    };

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const found = validateSignIn({
            ...values,
            email: values.email.trim(),
        });
        setErrors(found);
        if (found.email || found.password) {
            document
                .getElementById(found.email ? emailId : passwordId)
                ?.focus();
            return;
        }
        setPending(true);
        await signIn(values);
        setPending(false);
        toasts.add({
            title: "Signed in",
            description: `Welcome back, ${values.email.trim()}.`,
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });
    }

    return (
        <div className="flex flex-col gap-6">
            <Form noValidate aria-labelledby={labelledBy} onSubmit={submit}>
                <Field.Root invalid={Boolean(errors.email)}>
                    <Field.Label>Email</Field.Label>
                    <Field.Row>
                        <Field.Body>
                            <Input
                                id={emailId}
                                type="email"
                                name="email"
                                autoComplete="email"
                                placeholder="you@example.com"
                                value={values.email}
                                onChange={(event) =>
                                    change("email", event.target.value)
                                }
                            />
                        </Field.Body>
                    </Field.Row>
                    {errors.email && (
                        <Field.Error match>{errors.email}</Field.Error>
                    )}
                </Field.Root>
                <Field.Root invalid={Boolean(errors.password)}>
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                        <Field.Label htmlFor={passwordId}>Password</Field.Label>
                        <Link href="#reset-password" className="text-sm">
                            Forgot password?
                        </Link>
                    </div>
                    <Field.Row>
                        <PasswordInput.Root
                            id={passwordId}
                            name="password"
                            value={values.password}
                            onValueChange={(value) => change("password", value)}
                        >
                            <PasswordInput.Input
                                autoComplete="current-password"
                                aria-invalid={
                                    errors.password ? true : undefined
                                }
                                aria-describedby={
                                    errors.password
                                        ? passwordErrorId
                                        : undefined
                                }
                            />
                            <PasswordInput.VisibilityTrigger aria-label="Show password" />
                        </PasswordInput.Root>
                    </Field.Row>
                    {errors.password && (
                        <Field.Error id={passwordErrorId} match>
                            {errors.password}
                        </Field.Error>
                    )}
                </Field.Root>
                <Field.ChoiceRoot>
                    <Checkbox.Root id={rememberId} name="remember">
                        <Checkbox.Indicator />
                    </Checkbox.Root>
                    <Field.Label htmlFor={rememberId}>
                        Remember me for 30 days
                    </Field.Label>
                </Field.ChoiceRoot>
                <Clickable.Button
                    type="submit"
                    className="palette-neutral w-full"
                    disabled={pending}
                >
                    {pending && <Spinner aria-hidden />}
                    {pending ? "Signing in…" : "Sign in"}
                </Clickable.Button>
            </Form>
            <ProviderButtons
                onSelect={(label) =>
                    toasts.add({
                        title: label,
                        description:
                            "Your app hands over to the provider here.",
                    })
                }
            />
        </div>
    );
}
