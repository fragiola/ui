<script setup lang="ts">
import { CircleCheckIcon, UploadIcon } from "@lucide/vue";
import { type ComponentPublicInstance, ref, useTemplateRef, watch } from "vue";
import { Clickable } from "#/atoms/clickable";
import { Input, Textarea } from "#/atoms/fields";
import { Text } from "#/atoms/text";
import SettingsSection from "#/blocks/settings-01/components/settings-section.vue";
import { PHOTO_MB, PROFILE, type Profile, profileErrors, saveProfile } from "#/blocks/settings-01/data";
import { Avatar } from "#/ui/avatar";
import { Card } from "#/ui/card";
import { Field } from "#/ui/field";
import { FileUpload } from "#/ui/file-upload";
import { Form } from "#/ui/form";
import { Spinner } from "#/ui/spinner";
import { Toast, type ToastData } from "#/ui/toast";

const initials = (name: string) =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0]?.toUpperCase())
        .join("") || "?";

// The profile: a photo picked in the browser's dialog (an image up to 2 MB,
// previewed at once), the name, the email and a short bio. Save checks the
// fields, says what is wrong under each and moves the focus to the first;
// a valid profile waits on `saveProfile` and ends in a toast.
const toasts = Toast.useToastManager<ToastData>();
const form = useTemplateRef<ComponentPublicInstance>("form");
const profile = ref<Profile>(PROFILE);
const errors = ref<ReturnType<typeof profileErrors>>({});
const avatar = ref<File | null>(null);
const preview = ref<string>();
const refused = ref<string>();
const pending = ref(false);

// The preview is a URL of the picked file, released when it changes.
watch(avatar, (file, _previous, onCleanup) => {
    if (!file) {
        preview.value = undefined;
        return;
    }
    const url = URL.createObjectURL(file);
    preview.value = url;
    onCleanup(() => URL.revokeObjectURL(url));
});

const change = (key: keyof Profile, value: string) => {
    profile.value = { ...profile.value, [key]: value };
    const { [key]: _cleared, ...rest } = errors.value;
    errors.value = rest;
};

function pick(files: File[]) {
    const file = files.at(-1);
    if (!file) return;
    avatar.value = file;
    refused.value = undefined;
}

async function save(event: Event) {
    event.preventDefault();
    if (pending.value) return;
    const found = profileErrors(profile.value);
    errors.value = found;
    const first = (["name", "email", "bio"] as const).find((key) => found[key]);
    if (first) {
        (form.value?.$el as HTMLElement | undefined)?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
        return;
    }
    pending.value = true;
    await saveProfile(profile.value, avatar.value);
    pending.value = false;
    toasts.add({
        title: "Profile saved",
        description: "Your changes are live across the workspace.",
        data: { icon: CircleCheckIcon, palette: "palette-green" },
    });
}
</script>

<template>
    <SettingsSection id="profile" title="Profile" description="How others see you in the workspace.">
        <Card.Root>
            <Form ref="form" novalidate aria-label="Profile" class="contents" @submit="save">
                <Card.Content class="flex flex-col gap-4">
                    <FileUpload.Root
                        class="flex-row flex-wrap items-center gap-4"
                        :value="[]"
                        accept="image/*"
                        :max-files="1"
                        :max-file-size="PHOTO_MB * 1_000_000"
                        @value-change="pick"
                        @file-reject="refused = `Choose an image up to ${PHOTO_MB} MB.`"
                    >
                        <Avatar.Root class="size-16">
                            <Avatar.Image v-if="preview" :src="preview" alt="Your new photo" />
                            <Avatar.Fallback class="text-lg">{{ initials(profile.name) }}</Avatar.Fallback>
                        </Avatar.Root>
                        <div class="flex flex-col gap-2">
                            <div class="flex flex-wrap gap-2">
                                <FileUpload.Trigger><UploadIcon aria-hidden="true" />Upload photo</FileUpload.Trigger>
                                <Clickable.Button v-if="avatar" variant="ghost" size="sm" @click="avatar = null"
                                    >Remove</Clickable.Button
                                >
                            </div>
                            <div role="status" class="text-xs">
                                <Text.Error v-if="refused">{{ refused }}</Text.Error>
                                <span v-else class="text-palette-accent/85">{{
                                    avatar ? `${avatar.name}, saved with the profile.` : `An image, up to ${PHOTO_MB} MB.`
                                }}</span>
                            </div>
                        </div>
                        <FileUpload.HiddenInput aria-label="Profile photo" />
                    </FileUpload.Root>
                    <div class="grid gap-4 @2xl:grid-cols-2">
                        <Field.Root :invalid="Boolean(errors.name)">
                            <Field.Label>Name</Field.Label>
                            <Field.Row>
                                <Field.Body>
                                    <Input
                                        name="name"
                                        autocomplete="name"
                                        :value="profile.name"
                                        @update:value="(value: string) => change('name', value)"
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
                                        name="email"
                                        type="email"
                                        autocomplete="email"
                                        :value="profile.email"
                                        @update:value="(value: string) => change('email', value)"
                                    />
                                </Field.Body>
                            </Field.Row>
                            <Field.Error v-if="errors.email" match>{{ errors.email }}</Field.Error>
                        </Field.Root>
                    </div>
                    <Field.Root :invalid="Boolean(errors.bio)">
                        <Field.Label>Bio</Field.Label>
                        <Field.Row>
                            <Field.Body>
                                <Textarea
                                    name="bio"
                                    :rows="3"
                                    :value="profile.bio"
                                    @update:value="(value: string) => change('bio', value)"
                                />
                            </Field.Body>
                        </Field.Row>
                        <Field.Error v-if="errors.bio" match>{{ errors.bio }}</Field.Error>
                        <Field.Description v-else>{{ 160 - profile.bio.length }} characters left.</Field.Description>
                    </Field.Root>
                </Card.Content>
                <Card.Footer class="justify-end">
                    <Clickable.Button type="submit" class="palette-neutral" :disabled="pending">
                        <Spinner v-if="pending" aria-hidden />{{ pending ? "Saving…" : "Save profile" }}
                    </Clickable.Button>
                </Card.Footer>
            </Form>
        </Card.Root>
    </SettingsSection>
</template>
