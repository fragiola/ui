"use client";

import { type FormEvent, useId, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { Text } from "#/atoms/text";
import { PasswordRules } from "#/blocks/authentication-03/components/password-rules";
import { ProviderButtons } from "#/blocks/authentication-03/components/provider-buttons";
import {
    createAccount,
    type SignUpErrors,
    type SignUpValues,
    validateSignUp,
} from "#/blocks/authentication-03/data";
import { Checkbox } from "#/ui/checkbox";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Link } from "#/ui/link";
import { PasswordInput } from "#/ui/password-input";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

const ORDER: (keyof SignUpValues)[] = ["name", "email", "password", "terms"];

// The form: name, email, a password whose rules are checked as it is typed,
// the terms, then the other ways in. On submit it checks every field (in
// its own words: noValidate), shows each error under its field and moves
// the focus to the first one; a valid submit waits on `createAccount` and
// hands the address to `onCreated`.
export function SignUpForm({
    labelledBy,
    onCreated,
}: {
    labelledBy: string;
    onCreated: (email: string) => void;
}) {
    const toasts = Toast.useToastManager<ToastData>();
    const ids = {
        name: useId(),
        email: useId(),
        password: useId(),
        terms: useId(),
    };
    const rulesId = useId();
    const passwordErrorId = useId();
    const termsErrorId = useId();
    const [values, setValues] = useState<SignUpValues>({
        name: "",
        email: "",
        password: "",
        terms: false,
    });
    const [errors, setErrors] = useState<SignUpErrors>({});
    const [pending, setPending] = useState(false);

    const change = <K extends keyof SignUpValues>(
        key: K,
        value: SignUpValues[K],
    ) => {
        setValues((current) => ({ ...current, [key]: value }));
        setErrors((current) => ({ ...current, [key]: undefined }));
    };

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const found = validateSignUp(values);
        setErrors(found);
        const first = ORDER.find((key) => found[key]);
        if (first) {
            document.getElementById(ids[first])?.focus();
            return;
        }
        setPending(true);
        await createAccount(values);
        setPending(false);
        onCreated(values.email.trim());
    }

    return (
        <div className="flex flex-col gap-6">
            <Form noValidate aria-labelledby={labelledBy} onSubmit={submit}>
                <Field.Root invalid={Boolean(errors.name)}>
                    <Field.Label>Name</Field.Label>
                    <Field.Row>
                        <Field.Body>
                            <Input
                                id={ids.name}
                                name="name"
                                autoComplete="name"
                                value={values.name}
                                onChange={(event) =>
                                    change("name", event.target.value)
                                }
                            />
                        </Field.Body>
                    </Field.Row>
                    {errors.name && (
                        <Field.Error match>{errors.name}</Field.Error>
                    )}
                </Field.Root>
                <Field.Root invalid={Boolean(errors.email)}>
                    <Field.Label>Email</Field.Label>
                    <Field.Row>
                        <Field.Body>
                            <Input
                                id={ids.email}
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
                    <Field.Label htmlFor={ids.password}>Password</Field.Label>
                    <Field.Row>
                        <PasswordInput.Root
                            id={ids.password}
                            name="password"
                            value={values.password}
                            onValueChange={(value) => change("password", value)}
                        >
                            <PasswordInput.Input
                                autoComplete="new-password"
                                aria-invalid={
                                    errors.password ? true : undefined
                                }
                                aria-describedby={
                                    errors.password
                                        ? `${rulesId} ${passwordErrorId}`
                                        : rulesId
                                }
                            />
                            <PasswordInput.VisibilityTrigger aria-label="Show password" />
                        </PasswordInput.Root>
                    </Field.Row>
                    <PasswordRules id={rulesId} password={values.password} />
                    {errors.password && (
                        <Field.Error id={passwordErrorId} match>
                            {errors.password}
                        </Field.Error>
                    )}
                </Field.Root>
                <div className="flex flex-col gap-1.5">
                    <Field.ChoiceRoot invalid={Boolean(errors.terms)}>
                        <Checkbox.Root
                            id={ids.terms}
                            name="terms"
                            checked={values.terms}
                            onCheckedChange={(checked) =>
                                change("terms", checked)
                            }
                            aria-describedby={
                                errors.terms ? termsErrorId : undefined
                            }
                        >
                            <Checkbox.Indicator />
                        </Checkbox.Root>
                        <div className="flex flex-col gap-1">
                            <Field.Label htmlFor={ids.terms}>
                                I accept the terms of service
                            </Field.Label>
                            <Link href="#terms" className="w-fit text-sm">
                                Read the terms
                            </Link>
                        </div>
                    </Field.ChoiceRoot>
                    {errors.terms && (
                        <Text.Error id={termsErrorId}>
                            {errors.terms}
                        </Text.Error>
                    )}
                </div>
                <Clickable.Button
                    type="submit"
                    className="palette-neutral w-full"
                    disabled={pending}
                >
                    {pending && <Spinner aria-hidden />}
                    {pending ? "Creating account…" : "Create account"}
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
