import {
    Component,
    ElementRef,
    input,
    linkedSignal,
    output,
    signal,
    viewChild,
} from "@angular/core";
import { LucideUserPlus } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { ATOMS_FIELDS } from "#/atoms/fields";
import {
    ROLES,
    type Role,
    type User,
    type UserDraft,
    validateUser,
} from "#/blocks/data-01/data";
import { DRAWER } from "#/ui/drawer";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { SELECT } from "#/ui/select";
import { Spinner } from "#/ui/spinner";

const EMPTY: UserDraft = { name: "", email: "", role: "Member" };
// Fragiola Primitives' Select takes its items as a list (React's takes a map).
const ROLE_ITEMS = ROLES.map((role) => ({ value: role, label: role }));

type Side = "left" | "right";
type Errors = Partial<Record<keyof UserDraft, string>>;

// The inline end, as Drawer's physical side: the right in a left-to-right
// page, the left in a right-to-left one.
const inlineEnd = (element: Element | null | undefined): Side =>
    element && getComputedStyle(element).direction === "rtl" ? "left" : "right";

/** React's useId: the role label's id, per drawer. */
let ids = 0;

// The edit drawer, from the inline end (either side, as the page reads): a user's name, email and role,
// checked on save (a message under each field, the focus on the first
// problem). Its trigger ("Add user") opens it empty; a row's Edit opens it
// from code with that user (`user`, `open`, `(openChange)`). Saving hands
// the draft to `save` (a function input, so the drawer waits on it, as
// React's `onSave`), which closes it. A component that renders the trigger
// and the drawer (`contents`).
@Component({
    selector: "[fuiUserDrawer]",
    imports: [
        LucideUserPlus,
        CLICKABLE,
        ATOMS_FIELDS,
        DRAWER,
        FIELD,
        Form,
        SELECT,
        Spinner,
    ],
    host: { class: "contents" },
    template: `
        <ng-container fuiDrawerRoot [swipeDirection]="side()" [open]="open()" (openChange)="openChange.emit($event)">
            <button #trigger fuiDrawerTrigger fuiClickableButton [class]="primary">
                <svg lucideUserPlus></svg>
                Add user
            </button>
            <ng-template fuiDrawerPortal>
                <div fuiDrawerBackdrop></div>
                <div fuiDrawerViewport [side]="side()">
                    <div fuiDrawerPopup [side]="side()">
                        <div fuiDrawerContent>
                            <form fuiForm novalidate [class]="bare" (submit)="submit($event)">
                                <div fuiDrawerHeader>
                                    <h2 fuiDrawerTitle>{{ user() ? "Edit user" : "Add user" }}</h2>
                                    <p fuiDrawerDescription>{{ description() }}</p>
                                </div>
                                <div fuiDrawerBody [class]="stack">
                                    <div fuiFieldRoot [invalid]="!!errors().name">
                                        <label fuiFieldLabel>Name</label>
                                        <div fuiFieldRow>
                                            <div fuiFieldBody>
                                                <input fuiInput name="name" autocomplete="off" [value]="draft().name" (valueChange)="change({ name: $event })" />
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
                                                <input fuiInput type="email" name="email" autocomplete="off" [value]="draft().email" (valueChange)="change({ email: $event })" />
                                            </div>
                                        </div>
                                        @if (errors().email; as error) {
                                            <span *fuiFieldError="true">{{ error }}</span>
                                        }
                                    </div>
                                    <div fuiFieldRoot>
                                        <label fuiFieldLabel [id]="roleId">Role</label>
                                        <ng-container
                                            fuiSelectRoot
                                            [items]="roleItems"
                                            [value]="draft().role"
                                            [disabled]="user()?.role === 'Owner'"
                                            (valueChange)="changeRole($event)"
                                        >
                                            <button fuiSelectTrigger [attr.aria-labelledby]="roleId">
                                                <span fuiSelectValue></span>
                                            </button>
                                            <ng-template fuiSelectContent>
                                                @for (role of roles; track role) {
                                                    <div fuiSelectItem [value]="role" [disabled]="role === 'Owner'">{{ role }}</div>
                                                }
                                            </ng-template>
                                        </ng-container>
                                    </div>
                                </div>
                                <div fuiDrawerFooter>
                                    <button fuiDrawerClose variant="outline" size="md">Cancel</button>
                                    <button fuiClickableButton type="submit" [class]="primary" [disabled]="pending()">
                                        @if (pending()) {
                                            <svg fuiSpinner aria-hidden="true"></svg>
                                        }
                                        {{ pending() ? "Saving…" : user() ? "Save changes" : "Add user" }}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </ng-template>
        </ng-container>
    `,
})
export class UserDrawer {
    readonly open = input.required<boolean>();
    /** the user edited; `null` adds one */
    readonly user = input.required<User | null>();
    readonly users = input.required<readonly User[]>();
    /** saves the draft; the drawer waits on it */
    readonly save = input.required<(draft: UserDraft) => Promise<void>>();
    readonly openChange = output<boolean>();

    protected readonly primary = "palette-neutral";
    protected readonly bare = "contents";
    protected readonly stack = "flex flex-col gap-4";
    protected readonly roles = ROLES;
    protected readonly roleItems = ROLE_ITEMS;
    protected readonly roleId = `data-01-role-${ids++}`;
    protected readonly pending = signal(false);
    private readonly trigger = viewChild.required("trigger", {
        read: ElementRef,
    });

    // Opening (a new user to edit, or none) starts a new draft and reads
    // the reading direction off the mounted trigger, before the drawer
    // renders: the popup mounts on the right side from its first frame.
    // Closing keeps them, while the drawer leaves.
    private readonly opening = () => ({ user: this.user(), open: this.open() });
    protected readonly side = linkedSignal<{ open: boolean }, Side>({
        source: this.opening,
        computation: ({ open }, previous) =>
            open
                ? inlineEnd(this.trigger().nativeElement as Element)
                : (previous?.value ?? "right"),
    });
    protected readonly draft = linkedSignal<
        { user: User | null; open: boolean },
        UserDraft
    >({
        source: this.opening,
        computation: ({ user, open }, previous) =>
            open || !previous ? (user ? { ...user } : EMPTY) : previous.value,
    });
    protected readonly errors = linkedSignal<{ open: boolean }, Errors>({
        source: this.opening,
        computation: ({ open }, previous) =>
            open || !previous ? {} : previous.value,
    });

    protected description(): string {
        const user = this.user();
        return user
            ? `Change ${user.name}’s details and role.`
            : "Invite someone to the workspace.";
    }

    protected change(patch: Partial<UserDraft>): void {
        this.draft.update((current) => ({ ...current, ...patch }));
        this.errors.update((current) => {
            const next = { ...current };
            for (const key of Object.keys(patch)) {
                delete next[key as keyof UserDraft];
            }
            return next;
        });
    }

    protected changeRole(role: unknown): void {
        this.change({ role: role as Role });
    }

    protected async submit(event: Event): Promise<void> {
        event.preventDefault();
        const form = event.currentTarget as HTMLFormElement;
        const user = this.user();
        const others = this.users().filter((other) => other.id !== user?.id);
        const found = validateUser(this.draft(), others);
        this.errors.set(found);
        const first = Object.keys(found)[0];
        if (first) {
            form.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
            return;
        }
        const draft = this.draft();
        this.pending.set(true);
        try {
            await this.save()({
                ...draft,
                name: draft.name.trim(),
                email: draft.email.trim().toLowerCase(),
            });
        } finally {
            this.pending.set(false);
        }
    }
}
