"use client";

import { UserPlusIcon } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import {
    ROLES,
    type Role,
    type User,
    type UserDraft,
    validateUser,
} from "#/blocks/data-01/data";
import { Drawer } from "#/ui/drawer";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Select } from "#/ui/select";
import { Spinner } from "#/ui/spinner";

const EMPTY: UserDraft = { name: "", email: "", role: "Member" };
const ROLE_ITEMS = Object.fromEntries(ROLES.map((role) => [role, role]));

type Side = "left" | "right";

// The inline end, as Drawer's physical side: the right in a left-to-right
// page, the left in a right-to-left one.
const inlineEnd = (element: Element | null): Side =>
    element && getComputedStyle(element).direction === "rtl" ? "left" : "right";

// The edit drawer, from the inline end (either side, as the page reads): a user's name, email and role,
// checked on save (a message under each field, the focus on the first
// problem). Its trigger ("Add user") opens it empty; a row's Edit opens it
// from code with that user (`user`, `open`). Saving hands the draft to
// `onSave`, which closes it.
export function UserDrawer({
    open,
    user,
    users,
    onOpenChange,
    onSave,
}: {
    open: boolean;
    /** the user edited; `null` adds one */
    user: User | null;
    users: readonly User[];
    onOpenChange: (open: boolean) => void;
    onSave: (draft: UserDraft) => Promise<void>;
}) {
    const [draft, setDraft] = useState<UserDraft>(EMPTY);
    const [errors, setErrors] = useState<
        Partial<Record<keyof UserDraft, string>>
    >({});
    const [pending, setPending] = useState(false);
    const trigger = useRef<HTMLButtonElement>(null);
    const [side, setSide] = useState<Side>("right");
    // Opening (a new user to edit, or none) starts a new draft and reads
    // the reading direction off the mounted trigger, while rendering: the
    // popup mounts on the right side from its first frame.
    const [shown, setShown] = useState<{ user: User | null; open: boolean }>({
        user,
        open,
    });
    if (shown.user !== user || shown.open !== open) {
        setShown({ user, open });
        if (open) {
            setSide(inlineEnd(trigger.current));
            setDraft(user ? { ...user } : EMPTY);
            setErrors({});
        }
    }

    const change = (patch: Partial<UserDraft>) => {
        setDraft((current) => ({ ...current, ...patch }));
        setErrors((current) => {
            const next = { ...current };
            for (const key of Object.keys(patch)) {
                delete next[key as keyof UserDraft];
            }
            return next;
        });
    };

    async function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const others = users.filter((other) => other.id !== user?.id);
        const found = validateUser(draft, others);
        setErrors(found);
        const first = Object.keys(found)[0];
        if (first) {
            form.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
            return;
        }
        setPending(true);
        try {
            await onSave({
                ...draft,
                name: draft.name.trim(),
                email: draft.email.trim().toLowerCase(),
            });
        } finally {
            setPending(false);
        }
    }

    return (
        <Drawer.Root
            swipeDirection={side}
            open={open}
            onOpenChange={onOpenChange}
        >
            <Drawer.Trigger
                ref={trigger}
                render={<Clickable.Button className="palette-neutral" />}
            >
                <UserPlusIcon />
                Add user
            </Drawer.Trigger>
            <Drawer.Portal>
                <Drawer.Backdrop />
                <Drawer.Viewport side={side}>
                    <Drawer.Popup side={side}>
                        <Drawer.Content>
                            <Form
                                noValidate
                                className="contents"
                                onSubmit={save}
                            >
                                <Drawer.Header>
                                    <Drawer.Title>
                                        {user ? "Edit user" : "Add user"}
                                    </Drawer.Title>
                                    <Drawer.Description>
                                        {user
                                            ? `Change ${user.name}’s details and role.`
                                            : "Invite someone to the workspace."}
                                    </Drawer.Description>
                                </Drawer.Header>
                                <Drawer.Body className="flex flex-col gap-4">
                                    <Field.Root invalid={Boolean(errors.name)}>
                                        <Field.Label>Name</Field.Label>
                                        <Field.Row>
                                            <Field.Body>
                                                <Input
                                                    name="name"
                                                    autoComplete="off"
                                                    value={draft.name}
                                                    onChange={(event) =>
                                                        change({
                                                            name: event.target
                                                                .value,
                                                        })
                                                    }
                                                />
                                            </Field.Body>
                                        </Field.Row>
                                        {errors.name && (
                                            <Field.Error match>
                                                {errors.name}
                                            </Field.Error>
                                        )}
                                    </Field.Root>
                                    <Field.Root invalid={Boolean(errors.email)}>
                                        <Field.Label>Email</Field.Label>
                                        <Field.Row>
                                            <Field.Body>
                                                <Input
                                                    type="email"
                                                    name="email"
                                                    autoComplete="off"
                                                    value={draft.email}
                                                    onChange={(event) =>
                                                        change({
                                                            email: event.target
                                                                .value,
                                                        })
                                                    }
                                                />
                                            </Field.Body>
                                        </Field.Row>
                                        {errors.email && (
                                            <Field.Error match>
                                                {errors.email}
                                            </Field.Error>
                                        )}
                                    </Field.Root>
                                    <Field.Root>
                                        <Field.Label>Role</Field.Label>
                                        <Select.Root
                                            items={ROLE_ITEMS}
                                            value={draft.role}
                                            disabled={user?.role === "Owner"}
                                            onValueChange={(role) =>
                                                change({ role: role as Role })
                                            }
                                        >
                                            <Select.Trigger>
                                                <Select.Value />
                                            </Select.Trigger>
                                            <Select.Content>
                                                {ROLES.map((role) => (
                                                    <Select.Item
                                                        key={role}
                                                        value={role}
                                                        disabled={
                                                            role === "Owner"
                                                        }
                                                    >
                                                        {role}
                                                    </Select.Item>
                                                ))}
                                            </Select.Content>
                                        </Select.Root>
                                    </Field.Root>
                                </Drawer.Body>
                                <Drawer.Footer>
                                    <Drawer.Close
                                        render={
                                            <Clickable.Button variant="outline" />
                                        }
                                    >
                                        Cancel
                                    </Drawer.Close>
                                    <Clickable.Button
                                        type="submit"
                                        className="palette-neutral"
                                        disabled={pending}
                                    >
                                        {pending && <Spinner aria-hidden />}
                                        {pending
                                            ? "Saving…"
                                            : user
                                              ? "Save changes"
                                              : "Add user"}
                                    </Clickable.Button>
                                </Drawer.Footer>
                            </Form>
                        </Drawer.Content>
                    </Drawer.Popup>
                </Drawer.Viewport>
            </Drawer.Portal>
        </Drawer.Root>
    );
}
