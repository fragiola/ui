import { Component, input, output, signal } from "@angular/core";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
import { StepHeading } from "#/blocks/onboarding-01/components/step-heading";
import {
    INVITE_ROLES,
    isEmail,
    MAX_INVITES,
    type Setup,
} from "#/blocks/onboarding-01/data";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { SELECT } from "#/ui/select";
import { STEPS } from "#/ui/steps";
import { TAGS_INPUT } from "#/ui/tags-input";

// Fragiola Primitives' Select takes its items as a list (React's takes a map).
const ROLE_ITEMS = INVITE_ROLES.map((role) => ({ value: role, label: role }));

let ids = 0;

// The second step: the people to invite, as tags (Enter, a comma or a
// paste adds addresses; a wrong one stays in the field with the reason
// below), and the role they join with. It is optional: Continue with no one
// skips it. Back keeps what was typed. The host is the form
// (`<form fuiInviteStep>`).
@Component({
    selector: "[fuiInviteStep]",
    imports: [CLICKABLE, TEXT, StepHeading, FIELD, SELECT, STEPS, TAGS_INPUT],
    hostDirectives: [Form],
    host: {
        novalidate: "",
        "[attr.aria-labelledby]": "id + '-title'",
        "(submit)": "submit($event)",
    },
    template: `
        <div
            fuiStepHeading
            [index]="1"
            [id]="id + '-title'"
            [title]="'Invite your team'"
            [description]="'They get an email to join; you can do it later too.'"
        ></div>
        <div [class]="group">
            <label fuiTextLabel [id]="id + '-people'">Email addresses</label>
            <div
                fuiTagsInputRoot
                #tags="fuiTagsInputRoot"
                name="invites"
                [value]="setup().invites"
                [max]="max"
                [validate]="isEmail"
                (valueChange)="changeInvites($event)"
                (valueInvalid)="refuse($event.value, $event.details.cause)"
            >
                <div fuiTagsInputControl>
                    @for (email of tags.tags(); track email; let index = $index) {
                        <div fuiTagsInputTag [index]="index">
                            <span fuiTagsInputTagText>{{ email }}</span>
                            <button fuiTagsInputTagRemove [attr.aria-label]="'Remove ' + email"></button>
                        </div>
                    }
                    <input
                        fuiTagsInputInput
                        [attr.aria-labelledby]="id + '-people'"
                        [attr.aria-describedby]="id + '-people-note'"
                        placeholder="name&#64;example.com"
                    />
                </div>
                <button fuiTagsInputClearTrigger aria-label="Clear the addresses"></button>
            </div>
            <div [id]="id + '-people-note'" role="status" [class]="note">
                @if (refused(); as reason) {
                    <span fuiTextError>{{ reason }}</span>
                } @else {
                    <span [class]="hint">{{
                        setup().invites.length === 0
                            ? "Press Enter or type a comma after each address."
                            : setup().invites.length + " of " + max + " people invited."
                    }}</span>
                }
            </div>
        </div>
        <div fuiFieldRoot>
            <label fuiFieldLabel [id]="id + '-role'">They join as</label>
            <ng-container fuiSelectRoot [items]="roleItems" [value]="setup().role" (valueChange)="change.emit({ role: $event ?? '' })">
                <button fuiSelectTrigger [attr.aria-labelledby]="id + '-role'" [class]="trigger">
                    <span fuiSelectValue></span>
                </button>
                <ng-template fuiSelectContent>
                    @for (role of roles; track role) {
                        <div fuiSelectItem [value]="role">{{ role }}</div>
                    }
                </ng-template>
            </ng-container>
        </div>
        <div fuiStepsActions [class]="actions">
            <button fuiStepsPrevTrigger>Back</button>
            <button fuiClickableButton type="submit" [class]="primary">
                {{ setup().invites.length === 0 ? "Skip for now" : "Continue" }}
            </button>
        </div>
    `,
})
export class InviteStep {
    protected readonly group = "flex flex-col gap-2";
    protected readonly note = "text-xs";
    protected readonly hint = "text-palette-accent/85";
    protected readonly trigger = "w-full @md:w-56";
    protected readonly actions = "justify-between";
    protected readonly primary = "palette-neutral";
    readonly setup = input.required<Setup>();
    readonly change = output<Partial<Setup>>();
    readonly done = output<void>();

    protected readonly id = `invite-step-${++ids}`;
    protected readonly max = MAX_INVITES;
    protected readonly isEmail = isEmail;
    protected readonly roles = INVITE_ROLES;
    protected readonly roleItems = ROLE_ITEMS;
    protected readonly refused = signal<string | null>(null);

    protected changeInvites(invites: readonly string[]) {
        this.change.emit({ invites: [...invites] });
        this.refused.set(null);
    }

    protected refuse(text: string, cause: string) {
        this.refused.set(
            cause === "duplicate"
                ? `${text} is already on the list.`
                : cause === "max"
                  ? `Up to ${MAX_INVITES} people at a time.`
                  : `${text} is not an email address.`,
        );
    }

    protected submit(event: SubmitEvent) {
        event.preventDefault();
        this.done.emit();
    }
}
