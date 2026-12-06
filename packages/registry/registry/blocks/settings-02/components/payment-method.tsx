"use client";

import { CircleCheckIcon, CreditCardIcon } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import {
    CARD,
    type CardDraft,
    cardErrors,
    savePaymentMethod,
} from "#/blocks/settings-02/data";
import { Card } from "#/ui/card";
import { Dialog } from "#/ui/dialog";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

const EMPTY: CardDraft = { holder: "", number: "", expiry: "", cvc: "" };

const FIELDS = [
    {
        key: "holder",
        label: "Name on card",
        autoComplete: "cc-name",
        inputMode: undefined,
        placeholder: undefined,
    },
    {
        key: "number",
        label: "Card number",
        autoComplete: "cc-number",
        inputMode: "numeric",
        placeholder: "1234 5678 9012 3456",
    },
    {
        key: "expiry",
        label: "Expiry",
        autoComplete: "cc-exp",
        inputMode: "numeric",
        placeholder: "MM/YY",
    },
    {
        key: "cvc",
        label: "CVC",
        autoComplete: "cc-csc",
        inputMode: "numeric",
        placeholder: undefined,
    },
] as const;

// The card on file, and Edit: a dialog with the card's fields, checked on
// save (what is wrong under each field, the focus on the first). A valid
// card waits on `savePaymentMethod`, replaces the one shown, closes the
// dialog and ends in a toast.
export function PaymentMethod() {
    const toasts = Toast.useToastManager<ToastData>();
    const [card, setCard] = useState(CARD);
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState(EMPTY);
    const [errors, setErrors] = useState<ReturnType<typeof cardErrors>>({});
    const [pending, setPending] = useState(false);

    async function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending) return;
        const form = event.currentTarget;
        const found = cardErrors(draft);
        setErrors(found);
        const first = FIELDS.find(({ key }) => found[key]);
        if (first) {
            form.querySelector<HTMLElement>(`[name="${first.key}"]`)?.focus();
            return;
        }
        setPending(true);
        await savePaymentMethod(draft);
        setPending(false);
        setCard({
            holder: draft.holder.trim(),
            brand: draft.number.trim().startsWith("5") ? "Mastercard" : "Visa",
            last4: draft.number.replace(/\s/g, "").slice(-4),
            expiry: draft.expiry.trim(),
        });
        setOpen(false);
        toasts.add({
            title: "Payment method updated",
            description: "The next invoice is charged to the new card.",
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });
    }

    return (
        <Card.Root>
            <Card.Header>
                <Card.Title as="h2">Payment method</Card.Title>
                <Card.Description>Charged on the 1st.</Card.Description>
            </Card.Header>
            <Card.Content>
                <div className="flex items-center gap-3">
                    <CreditCardIcon
                        aria-hidden="true"
                        className="size-icon-lg shrink-0"
                    />
                    <div className="flex min-w-0 flex-col">
                        <span className="font-medium">
                            {card.brand} ending in {card.last4}
                        </span>
                        <span className="text-xs text-palette-accent/85">
                            {card.holder} · Expires {card.expiry}
                        </span>
                    </div>
                </div>
            </Card.Content>
            <Card.Footer className="justify-end">
                <Dialog.Root
                    open={open}
                    onOpenChange={(next) => {
                        setOpen(next);
                        if (next) {
                            setDraft({ ...EMPTY, holder: card.holder });
                            setErrors({});
                        }
                    }}
                >
                    <Dialog.Trigger
                        render={<Clickable.Button variant="outline" />}
                    >
                        Edit
                    </Dialog.Trigger>
                    <Dialog.Portal>
                        <Dialog.Backdrop />
                        <Dialog.Content>
                            <Form
                                noValidate
                                className="contents"
                                onSubmit={save}
                            >
                                <Dialog.Header>
                                    <Dialog.Title>
                                        Edit payment method
                                    </Dialog.Title>
                                    <Dialog.Description>
                                        The card replaces {card.brand} ending in{" "}
                                        {card.last4}.
                                    </Dialog.Description>
                                </Dialog.Header>
                                <Dialog.Body className="grid grid-cols-2 gap-4">
                                    {FIELDS.map(
                                        ({
                                            key,
                                            label,
                                            autoComplete,
                                            inputMode,
                                            placeholder,
                                        }) => (
                                            <Field.Root
                                                key={key}
                                                invalid={Boolean(errors[key])}
                                                className={
                                                    key === "holder" ||
                                                    key === "number"
                                                        ? "col-span-2"
                                                        : undefined
                                                }
                                            >
                                                <Field.Label>
                                                    {label}
                                                </Field.Label>
                                                <Field.Row>
                                                    <Field.Body>
                                                        <Input
                                                            name={key}
                                                            autoComplete={
                                                                autoComplete
                                                            }
                                                            inputMode={
                                                                inputMode
                                                            }
                                                            placeholder={
                                                                placeholder
                                                            }
                                                            value={draft[key]}
                                                            onChange={(
                                                                event,
                                                            ) => {
                                                                const value =
                                                                    event.target
                                                                        .value;
                                                                setDraft(
                                                                    (all) => ({
                                                                        ...all,
                                                                        [key]: value,
                                                                    }),
                                                                );
                                                                setErrors(
                                                                    ({
                                                                        [key]:
                                                                            _cleared,
                                                                        ...rest
                                                                    }) => rest,
                                                                );
                                                            }}
                                                        />
                                                    </Field.Body>
                                                </Field.Row>
                                                {errors[key] && (
                                                    <Field.Error match>
                                                        {errors[key]}
                                                    </Field.Error>
                                                )}
                                            </Field.Root>
                                        ),
                                    )}
                                </Dialog.Body>
                                <Dialog.Footer>
                                    <Dialog.Close
                                        render={
                                            <Clickable.Button variant="outline" />
                                        }
                                    >
                                        Cancel
                                    </Dialog.Close>
                                    <Clickable.Button
                                        type="submit"
                                        className="palette-neutral"
                                        disabled={pending}
                                    >
                                        {pending && <Spinner aria-hidden />}
                                        {pending ? "Saving…" : "Save card"}
                                    </Clickable.Button>
                                </Dialog.Footer>
                            </Form>
                        </Dialog.Content>
                    </Dialog.Portal>
                </Dialog.Root>
            </Card.Footer>
        </Card.Root>
    );
}
