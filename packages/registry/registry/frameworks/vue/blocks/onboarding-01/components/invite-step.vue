<script setup lang="ts">
import { ref, useId } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Text } from "#/atoms/text";
import StepHeading from "#/blocks/onboarding-01/components/step-heading.vue";
import {
    INVITE_ROLES,
    isEmail,
    MAX_INVITES,
    type Setup,
} from "#/blocks/onboarding-01/data";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { Select } from "#/ui/select";
import { Steps } from "#/ui/steps";
import { TagsInput } from "#/ui/tags-input";

const ROLE_ITEMS = Object.fromEntries(INVITE_ROLES.map((role) => [role, role]));

// The second step: the people to invite, as tags (Enter, a comma or a
// paste adds addresses; a wrong one stays in the field with the reason
// below), and the role they join with. It is optional: Continue with no one
// skips it. Back keeps what was typed.
const props = defineProps<{ setup: Setup }>();
const emit = defineEmits<{ change: [patch: Partial<Setup>]; done: [] }>();

const id = useId();
const refused = ref<string | null>(null);

function changeInvites(invites: string[]) {
    emit("change", { invites });
    refused.value = null;
}

function refuse(text: string, { cause }: { cause: string }) {
    refused.value =
        cause === "duplicate"
            ? `${text} is already on the list.`
            : cause === "max"
              ? `Up to ${MAX_INVITES} people at a time.`
              : `${text} is not an email address.`;
}

function submit(event: SubmitEvent) {
    event.preventDefault();
    emit("done");
}
</script>

<template>
    <Form novalidate :aria-labelledby="`${id}-title`" @submit="submit">
        <StepHeading
            :index="1"
            :id="`${id}-title`"
            title="Invite your team"
            description="They get an email to join; you can do it later too."
        />
        <div class="flex flex-col gap-2">
            <Text.Label :id="`${id}-people`">Email addresses</Text.Label>
            <TagsInput.Root
                name="invites"
                :value="props.setup.invites"
                :max="MAX_INVITES"
                :validate="isEmail"
                @update:value="changeInvites"
                @value-invalid="refuse"
            >
                <template #default="{ value }">
                    <TagsInput.Control>
                        <TagsInput.Tag v-for="(email, index) in value" :key="email" :index="index">
                            <TagsInput.TagText>{{ email }}</TagsInput.TagText>
                            <TagsInput.TagRemove :aria-label="`Remove ${email}`" />
                        </TagsInput.Tag>
                        <TagsInput.Input
                            :aria-labelledby="`${id}-people`"
                            :aria-describedby="`${id}-people-note`"
                            placeholder="name@example.com"
                        />
                    </TagsInput.Control>
                    <TagsInput.ClearTrigger aria-label="Clear the addresses" />
                </template>
            </TagsInput.Root>
            <div :id="`${id}-people-note`" role="status" class="text-xs">
                <Text.Error v-if="refused">{{ refused }}</Text.Error>
                <span v-else class="text-palette-accent/85">{{
                    props.setup.invites.length === 0
                        ? "Press Enter or type a comma after each address."
                        : `${props.setup.invites.length} of ${MAX_INVITES} people invited.`
                }}</span>
            </div>
        </div>
        <Field.Root>
            <Field.Label :id="`${id}-role`">They join as</Field.Label>
            <Select.Root
                :items="ROLE_ITEMS"
                :value="props.setup.role"
                @update:value="(role: unknown) => emit('change', { role: String(role) })"
            >
                <Select.Trigger :aria-labelledby="`${id}-role`" class="w-full @md:w-56">
                    <Select.Value />
                </Select.Trigger>
                <Select.Content>
                    <Select.Item v-for="role in INVITE_ROLES" :key="role" :value="role">
                        {{ role }}
                    </Select.Item>
                </Select.Content>
            </Select.Root>
        </Field.Root>
        <Steps.Actions class="justify-between">
            <Steps.PrevTrigger>Back</Steps.PrevTrigger>
            <Clickable.Button type="submit" class="palette-neutral">{{
                props.setup.invites.length === 0 ? "Skip for now" : "Continue"
            }}</Clickable.Button>
        </Steps.Actions>
    </Form>
</template>
