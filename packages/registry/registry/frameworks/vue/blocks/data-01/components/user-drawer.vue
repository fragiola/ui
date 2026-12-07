<script setup lang="ts">
import { UserPlusIcon } from "@lucide/vue";
import {
    type ComponentPublicInstance,
    ref,
    useTemplateRef,
    watch,
} from "vue";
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
const ROLE_ITEMS: Record<string, string> = Object.fromEntries(
    ROLES.map((role) => [role, role]),
);

type Side = "left" | "right";

// The inline end, as Drawer's physical side: the right in a left-to-right
// page, the left in a right-to-left one.
const inlineEnd = (element: Element | null | undefined): Side =>
    element && getComputedStyle(element).direction === "rtl" ? "left" : "right";

// The edit drawer, from the inline end (either side, as the page reads): a user's name, email and role,
// checked on save (a message under each field, the focus on the first
// problem). Its trigger ("Add user") opens it empty; a row's Edit opens it
// from code with that user (`user`, `open`). Saving hands the draft to
// `@save`, which closes it (a declared `onSave` prop, so the drawer awaits
// it, as React's `onSave`).
const props = defineProps<{
    open: boolean;
    /** the user edited; `null` adds one */
    user: User | null;
    users: readonly User[];
    /** `@save`: a prop, so the drawer waits on it */
    onSave: (draft: UserDraft) => Promise<void>;
}>();
const emit = defineEmits<{ "update:open": [open: boolean] }>();

const draft = ref<UserDraft>(EMPTY);
const errors = ref<Partial<Record<keyof UserDraft, string>>>({});
const pending = ref(false);
const trigger = useTemplateRef<ComponentPublicInstance>("trigger");
const side = ref<Side>("right");
// Opening (a new user to edit, or none) starts a new draft and reads the
// reading direction off the mounted trigger, before the drawer renders:
// the popup mounts on the right side from its first frame.
watch([() => props.user, () => props.open], () => {
    if (!props.open) return;
    side.value = inlineEnd(trigger.value?.$el as Element | undefined);
    draft.value = props.user ? { ...props.user } : EMPTY;
    errors.value = {};
});

function change(patch: Partial<UserDraft>) {
    draft.value = { ...draft.value, ...patch };
    const next = { ...errors.value };
    for (const key of Object.keys(patch)) {
        delete next[key as keyof UserDraft];
    }
    errors.value = next;
}

async function submit(event: SubmitEvent) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const others = props.users.filter((other) => other.id !== props.user?.id);
    const found = validateUser(draft.value, others);
    errors.value = found;
    const first = Object.keys(found)[0];
    if (first) {
        form.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
        return;
    }
    pending.value = true;
    try {
        await props.onSave({
            ...draft.value,
            name: draft.value.name.trim(),
            email: draft.value.email.trim().toLowerCase(),
        });
    } finally {
        pending.value = false;
    }
}
</script>

<template>
    <Drawer.Root :swipe-direction="side" :open="props.open" @update:open="(open: boolean) => emit('update:open', open)">
        <Drawer.Trigger ref="trigger" :as="Clickable.Button" class="palette-neutral">
            <UserPlusIcon />
            Add user
        </Drawer.Trigger>
        <Drawer.Portal>
            <Drawer.Backdrop />
            <Drawer.Viewport :side="side">
                <Drawer.Popup :side="side">
                    <Drawer.Content>
                        <Form novalidate class="contents" @submit="submit">
                            <Drawer.Header>
                                <Drawer.Title>{{ props.user ? "Edit user" : "Add user" }}</Drawer.Title>
                                <Drawer.Description>{{
                                    props.user
                                        ? `Change ${props.user.name}’s details and role.`
                                        : "Invite someone to the workspace."
                                }}</Drawer.Description>
                            </Drawer.Header>
                            <Drawer.Body class="flex flex-col gap-4">
                                <Field.Root :invalid="Boolean(errors.name)">
                                    <Field.Label>Name</Field.Label>
                                    <Field.Row>
                                        <Field.Body>
                                            <Input
                                                name="name"
                                                autocomplete="off"
                                                :value="draft.name"
                                                @update:value="(name: string) => change({ name })"
                                            />
                                        </Field.Body>
                                    </Field.Row>
                                    <Field.Error v-if="errors.name" match>{{ errors.name }}</Field.Error>
                                </Field.Root>
                                <Field.Root :invalid="Boolean(errors.email)">
                                    <Field.Label>Email</Field.Label>
                                    <Field.Row>
                                        <Field.Body>
                                            <Input
                                                type="email"
                                                name="email"
                                                autocomplete="off"
                                                :value="draft.email"
                                                @update:value="(email: string) => change({ email })"
                                            />
                                        </Field.Body>
                                    </Field.Row>
                                    <Field.Error v-if="errors.email" match>{{ errors.email }}</Field.Error>
                                </Field.Root>
                                <Field.Root>
                                    <Field.Label>Role</Field.Label>
                                    <Select.Root
                                        :items="ROLE_ITEMS"
                                        :value="draft.role"
                                        :disabled="props.user?.role === 'Owner'"
                                        @update:value="(role: unknown) => change({ role: role as Role })"
                                    >
                                        <Select.Trigger>
                                            <Select.Value />
                                        </Select.Trigger>
                                        <Select.Content>
                                            <Select.Item
                                                v-for="role in ROLES"
                                                :key="role"
                                                :value="role"
                                                :disabled="role === 'Owner'"
                                                >{{ role }}</Select.Item
                                            >
                                        </Select.Content>
                                    </Select.Root>
                                </Field.Root>
                            </Drawer.Body>
                            <Drawer.Footer>
                                <Drawer.Close variant="outline" size="md">Cancel</Drawer.Close>
                                <Clickable.Button type="submit" class="palette-neutral" :disabled="pending">
                                    <Spinner v-if="pending" aria-hidden />
                                    {{ pending ? "Saving…" : props.user ? "Save changes" : "Add user" }}
                                </Clickable.Button>
                            </Drawer.Footer>
                        </Form>
                    </Drawer.Content>
                </Drawer.Popup>
            </Drawer.Viewport>
        </Drawer.Portal>
    </Drawer.Root>
</template>
