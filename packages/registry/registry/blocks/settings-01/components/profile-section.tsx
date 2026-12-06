"use client";

import { CircleCheckIcon, UploadIcon } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Input, Textarea } from "#/atoms/fields";
import { Text } from "#/atoms/text";
import { SettingsSection } from "#/blocks/settings-01/components/settings-section";
import {
    PHOTO_MB,
    PROFILE,
    type Profile,
    profileErrors,
    saveProfile,
} from "#/blocks/settings-01/data";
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
export function ProfileSection() {
    const toasts = Toast.useToastManager<ToastData>();
    const form = useRef<HTMLFormElement>(null);
    const [profile, setProfile] = useState<Profile>(PROFILE);
    const [errors, setErrors] = useState<ReturnType<typeof profileErrors>>({});
    const [avatar, setAvatar] = useState<File | null>(null);
    const [preview, setPreview] = useState<string>();
    const [refused, setRefused] = useState<string>();
    const [pending, setPending] = useState(false);

    // The preview is a URL of the picked file, released when it changes.
    useEffect(() => {
        if (!avatar) return setPreview(undefined);
        const url = URL.createObjectURL(avatar);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [avatar]);

    const change = (key: keyof Profile, value: string) => {
        setProfile((all) => ({ ...all, [key]: value }));
        setErrors(({ [key]: _cleared, ...rest }) => rest);
    };

    async function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending) return;
        const found = profileErrors(profile);
        setErrors(found);
        const first = (["name", "email", "bio"] as const).find(
            (key) => found[key],
        );
        if (first) {
            form.current
                ?.querySelector<HTMLElement>(`[name="${first}"]`)
                ?.focus();
            return;
        }
        setPending(true);
        await saveProfile(profile, avatar);
        setPending(false);
        toasts.add({
            title: "Profile saved",
            description: "Your changes are live across the workspace.",
            data: { icon: <CircleCheckIcon />, palette: "palette-green" },
        });
    }

    return (
        <SettingsSection
            id="profile"
            title="Profile"
            description="How others see you in the workspace."
        >
            <Card.Root>
                <Form
                    ref={form}
                    noValidate
                    aria-label="Profile"
                    onSubmit={save}
                    className="contents"
                >
                    <Card.Content className="flex flex-col gap-4">
                        <FileUpload.Root
                            className="flex-row flex-wrap items-center gap-4"
                            value={[]}
                            accept="image/*"
                            maxFiles={1}
                            maxFileSize={PHOTO_MB * 1_000_000}
                            onValueChange={(files) => {
                                const file = files.at(-1);
                                if (!file) return;
                                setAvatar(file);
                                setRefused(undefined);
                            }}
                            onFileReject={() =>
                                setRefused(
                                    `Choose an image up to ${PHOTO_MB} MB.`,
                                )
                            }
                        >
                            <Avatar.Root className="size-16">
                                {preview && (
                                    <Avatar.Image
                                        src={preview}
                                        alt="Your new photo"
                                    />
                                )}
                                <Avatar.Fallback className="text-lg">
                                    {initials(profile.name)}
                                </Avatar.Fallback>
                            </Avatar.Root>
                            <div className="flex flex-col gap-2">
                                <div className="flex flex-wrap gap-2">
                                    <FileUpload.Trigger>
                                        <UploadIcon aria-hidden="true" />
                                        Upload photo
                                    </FileUpload.Trigger>
                                    {avatar && (
                                        <Clickable.Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setAvatar(null)}
                                        >
                                            Remove
                                        </Clickable.Button>
                                    )}
                                </div>
                                <div role="status" className="text-xs">
                                    {refused ? (
                                        <Text.Error>{refused}</Text.Error>
                                    ) : (
                                        <span className="text-palette-accent/85">
                                            {avatar
                                                ? `${avatar.name}, saved with the profile.`
                                                : `An image, up to ${PHOTO_MB} MB.`}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <FileUpload.HiddenInput aria-label="Profile photo" />
                        </FileUpload.Root>
                        <div className="grid gap-4 @2xl:grid-cols-2">
                            <Field.Root invalid={Boolean(errors.name)}>
                                <Field.Label>Name</Field.Label>
                                <Field.Row>
                                    <Field.Body>
                                        <Input
                                            name="name"
                                            autoComplete="name"
                                            value={profile.name}
                                            onChange={(event) =>
                                                change(
                                                    "name",
                                                    event.target.value,
                                                )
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
                                            name="email"
                                            type="email"
                                            autoComplete="email"
                                            value={profile.email}
                                            onChange={(event) =>
                                                change(
                                                    "email",
                                                    event.target.value,
                                                )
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
                        </div>
                        <Field.Root invalid={Boolean(errors.bio)}>
                            <Field.Label>Bio</Field.Label>
                            <Field.Row>
                                <Field.Body>
                                    <Textarea
                                        name="bio"
                                        rows={3}
                                        value={profile.bio}
                                        onChange={(event) =>
                                            change("bio", event.target.value)
                                        }
                                    />
                                </Field.Body>
                            </Field.Row>
                            {errors.bio ? (
                                <Field.Error match>{errors.bio}</Field.Error>
                            ) : (
                                <Field.Description>
                                    {160 - profile.bio.length} characters left.
                                </Field.Description>
                            )}
                        </Field.Root>
                    </Card.Content>
                    <Card.Footer className="justify-end">
                        <Clickable.Button
                            type="submit"
                            className="palette-neutral"
                            disabled={pending}
                        >
                            {pending && <Spinner aria-hidden />}
                            {pending ? "Saving…" : "Save profile"}
                        </Clickable.Button>
                    </Card.Footer>
                </Form>
            </Card.Root>
        </SettingsSection>
    );
}
