import {
    Component,
    computed,
    ElementRef,
    effect,
    signal,
    viewChild,
} from "@angular/core";
import { LucideCircleCheck, LucideUpload } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { ATOMS_FIELDS } from "#/atoms/fields";
import { TEXT } from "#/atoms/text";
import { SettingsSection } from "#/blocks/settings-01/components/settings-section";
import {
    PHOTO_MB,
    PROFILE,
    type Profile,
    profileErrors,
    saveProfile,
} from "#/blocks/settings-01/data";
import { AVATAR } from "#/ui/avatar";
import { CARD } from "#/ui/card";
import { FIELD } from "#/ui/field";
import { FILE_UPLOAD } from "#/ui/file-upload";
import { Form } from "#/ui/form";
import { Spinner } from "#/ui/spinner";
import { injectToastManager, type ToastData } from "#/ui/toast";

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
// a valid profile waits on `saveProfile` and ends in a toast. The host is
// `contents`: the section is its own.
@Component({
    selector: "[fuiProfileSection]",
    imports: [
        LucideUpload,
        CLICKABLE,
        ATOMS_FIELDS,
        TEXT,
        SettingsSection,
        AVATAR,
        CARD,
        FIELD,
        FILE_UPLOAD,
        Form,
        Spinner,
    ],
    host: { class: "contents" },
    template: `
        <section fuiSettingsSection section="profile" heading="Profile" description="How others see you in the workspace.">
            <div fuiCardRoot>
                <form #form fuiForm novalidate aria-label="Profile" [class]="bare" (submit)="save($event)">
                    <div fuiCardContent [class]="stack">
                        <div
                            fuiFileUploadRoot
                            [class]="upload"
                            [value]="none"
                            accept="image/*"
                            [maxFiles]="1"
                            [maxFileSize]="maxFileSize"
                            (valueChange)="pick($event)"
                            (fileReject)="refuse()"
                        >
                            <span fuiAvatarRoot [class]="photo">
                                @if (preview(); as src) {
                                    <span fuiAvatarImage [src]="src" [alt]="'Your new photo'"></span>
                                }
                                <span fuiAvatarFallback [class]="initialsText">{{ initials() }}</span>
                            </span>
                            <div [class]="column">
                                <div [class]="buttons">
                                    <button fuiFileUploadTrigger>
                                        <svg lucideUpload aria-hidden="true"></svg>
                                        Upload photo
                                    </button>
                                    @if (avatar()) {
                                        <button fuiClickableButton variant="ghost" size="sm" (click)="avatar.set(null)">Remove</button>
                                    }
                                </div>
                                <div role="status" [class]="status">
                                    @if (refused(); as message) {
                                        <span fuiTextError>{{ message }}</span>
                                    } @else {
                                        <span [class]="muted">{{ note() }}</span>
                                    }
                                </div>
                            </div>
                            <input fuiFileUploadHiddenInput aria-label="Profile photo" />
                        </div>
                        <div [class]="pair">
                            <div fuiFieldRoot [invalid]="!!errors().name">
                                <label fuiFieldLabel>Name</label>
                                <div fuiFieldRow>
                                    <div fuiFieldBody>
                                        <input fuiInput name="name" autocomplete="name" [value]="profile().name" (valueChange)="change('name', $event)" />
                                    </div>
                                </div>
                                @if (errors().name; as error) {
                                    <span *fuiFieldError="true">{{ error }}</span>
                                }
                            </div>
                            <div fuiFieldRoot [invalid]="!!errors().email">
                                <label fuiFieldLabel>Email</label>
                                <div fuiFieldRow>
                                    <div fuiFieldBody>
                                        <input fuiInput name="email" type="email" autocomplete="email" [value]="profile().email" (valueChange)="change('email', $event)" />
                                    </div>
                                </div>
                                @if (errors().email; as error) {
                                    <span *fuiFieldError="true">{{ error }}</span>
                                }
                            </div>
                        </div>
                        <div fuiFieldRoot [invalid]="!!errors().bio">
                            <label fuiFieldLabel>Bio</label>
                            <div fuiFieldRow>
                                <div fuiFieldBody>
                                    <textarea fuiTextarea name="bio" rows="3" [value]="profile().bio" (valueChange)="change('bio', $event)"></textarea>
                                </div>
                            </div>
                            @if (errors().bio; as error) {
                                <span *fuiFieldError="true">{{ error }}</span>
                            } @else {
                                <p fuiFieldDescription>{{ 160 - profile().bio.length }} characters left.</p>
                            }
                        </div>
                    </div>
                    <div fuiCardFooter [class]="actions">
                        <button fuiClickableButton type="submit" [class]="primary" [disabled]="pending()">
                            @if (pending()) {
                                <svg fuiSpinner aria-hidden="true"></svg>
                            }
                            {{ pending() ? "Saving…" : "Save profile" }}
                        </button>
                    </div>
                </form>
            </div>
        </section>
    `,
})
export class ProfileSection {
    protected readonly bare = "contents";
    protected readonly stack = "flex flex-col gap-4";
    protected readonly upload = "flex-row flex-wrap items-center gap-4";
    protected readonly photo = "size-16";
    protected readonly initialsText = "text-lg";
    protected readonly column = "flex flex-col gap-2";
    protected readonly buttons = "flex flex-wrap gap-2";
    protected readonly status = "text-xs";
    protected readonly muted = "text-palette-accent/85";
    protected readonly pair = "grid gap-4 @2xl:grid-cols-2";
    protected readonly actions = "justify-end";
    protected readonly primary = "palette-neutral";
    readonly #toasts = injectToastManager<ToastData>();
    private readonly form = viewChild.required("form", { read: ElementRef });
    protected readonly none: File[] = [];
    protected readonly maxFileSize = PHOTO_MB * 1_000_000;
    protected readonly profile = signal<Profile>(PROFILE);
    protected readonly errors = signal<ReturnType<typeof profileErrors>>({});
    protected readonly avatar = signal<File | null>(null);
    protected readonly preview = signal<string | undefined>(undefined);
    protected readonly refused = signal<string | undefined>(undefined);
    protected readonly pending = signal(false);
    protected readonly initials = computed(() => initials(this.profile().name));
    protected readonly note = computed(() => {
        const avatar = this.avatar();
        return avatar
            ? `${avatar.name}, saved with the profile.`
            : `An image, up to ${PHOTO_MB} MB.`;
    });

    constructor() {
        // The preview is a URL of the picked file, released when it changes.
        effect((onCleanup) => {
            const avatar = this.avatar();
            if (!avatar) return this.preview.set(undefined);
            const url = URL.createObjectURL(avatar);
            this.preview.set(url);
            onCleanup(() => URL.revokeObjectURL(url));
        });
    }

    protected change(key: keyof Profile, value: string) {
        this.profile.update((all) => ({ ...all, [key]: value }));
        this.errors.update(({ [key]: _cleared, ...rest }) => rest);
    }

    protected pick(files: File[]) {
        const file = files.at(-1);
        if (!file) return;
        this.avatar.set(file);
        this.refused.set(undefined);
    }

    protected refuse() {
        this.refused.set(`Choose an image up to ${PHOTO_MB} MB.`);
    }

    protected async save(event: Event) {
        event.preventDefault();
        if (this.pending()) return;
        const found = profileErrors(this.profile());
        this.errors.set(found);
        const first = (["name", "email", "bio"] as const).find(
            (key) => found[key],
        );
        if (first) {
            (this.form().nativeElement as HTMLFormElement)
                .querySelector<HTMLElement>(`[name="${first}"]`)
                ?.focus();
            return;
        }
        this.pending.set(true);
        await saveProfile(this.profile(), this.avatar());
        this.pending.set(false);
        this.#toasts.add({
            title: "Profile saved",
            description: "Your changes are live across the workspace.",
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }
}
