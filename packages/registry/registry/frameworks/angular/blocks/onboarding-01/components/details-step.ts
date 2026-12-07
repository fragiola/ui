import { Component, input, output, signal } from "@angular/core";
import { CLICKABLE } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
import { StepHeading } from "#/blocks/onboarding-01/components/step-heading";
import {
    DOMAIN,
    detailsErrors,
    type Setup,
    slugOf,
    TEAM_SIZES,
} from "#/blocks/onboarding-01/data";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { SELECT } from "#/ui/select";

// Fragiola Primitives' Select takes its items as a list (React's takes a map).
const SIZE_ITEMS = TEAM_SIZES.map((size) => ({ value: size, label: size }));

type Errors = ReturnType<typeof detailsErrors>;

let ids = 0;

// The first step: the workspace's name, its URL (suggested from the name
// until it is edited) and the team's size. Continue checks the three, says
// what is wrong under each and moves the focus to the first; a valid step
// emits `done`. The host is the form (`<form fuiDetailsStep>`).
@Component({
    selector: "[fuiDetailsStep]",
    imports: [CLICKABLE, Input, StepHeading, FIELD, SELECT],
    hostDirectives: [Form],
    host: {
        novalidate: "",
        "[attr.aria-labelledby]": "id + '-title'",
        "(submit)": "submit($event)",
    },
    template: `
        <div
            fuiStepHeading
            [index]="0"
            [id]="id + '-title'"
            [title]="'Workspace details'"
            [description]="'What your team will see when they sign in.'"
        ></div>
        <div fuiFieldRoot [invalid]="!!errors().name">
            <label fuiFieldLabel>Workspace name</label>
            <div fuiFieldRow>
                <div fuiFieldBody>
                    <input
                        fuiInput
                        data-field="name"
                        name="name"
                        autocomplete="organization"
                        placeholder="Acme"
                        [value]="setup().name"
                        (valueChange)="changeName($event)"
                    />
                </div>
            </div>
            @if (errors().name; as error) {
                <span *fuiFieldError="true">{{ error }}</span>
            }
        </div>
        <div fuiFieldRoot [invalid]="!!errors().slug">
            <label fuiFieldLabel>Workspace URL</label>
            <div fuiFieldRow>
                <div fuiFieldAddon side="inline-start">{{ domain }}</div>
                <div fuiFieldBody>
                    <input
                        fuiInput
                        data-field="slug"
                        name="slug"
                        autocapitalize="none"
                        spellcheck="false"
                        [value]="setup().slug"
                        (valueChange)="changeSlug($event)"
                    />
                </div>
            </div>
            @if (errors().slug; as error) {
                <span *fuiFieldError="true">{{ error }}</span>
            }
        </div>
        <div fuiFieldRoot [invalid]="!!errors().size">
            <label fuiFieldLabel [id]="id + '-size'">Team size</label>
            <ng-container fuiSelectRoot [items]="sizeItems" [value]="setup().size" (valueChange)="changeSize($event)">
                <button
                    fuiSelectTrigger
                    data-field="size"
                    [attr.aria-labelledby]="id + '-size'"
                    [class]="trigger"
                >
                    <span fuiSelectValue placeholder="Choose a size"></span>
                </button>
                <ng-template fuiSelectContent>
                    @for (size of sizes; track size) {
                        <div fuiSelectItem [value]="size">{{ size }}</div>
                    }
                </ng-template>
            </ng-container>
            @if (errors().size; as error) {
                <span *fuiFieldError="true">{{ error }}</span>
            }
        </div>
        <div [class]="actions">
            <button fuiClickableButton type="submit" [class]="primary">Continue</button>
        </div>
    `,
})
export class DetailsStep {
    protected readonly trigger = "w-full @md:w-56";
    protected readonly actions = "flex justify-end";
    protected readonly primary = "palette-neutral";
    readonly setup = input.required<Setup>();
    readonly change = output<Partial<Setup>>();
    readonly done = output<void>();

    protected readonly id = `details-step-${++ids}`;
    protected readonly domain = DOMAIN;
    protected readonly sizes = TEAM_SIZES;
    protected readonly sizeItems = SIZE_ITEMS;
    protected readonly errors = signal<Errors>({});
    // The URL follows the name until the user writes one of their own.
    #slugEdited = false;

    #clear(key: keyof Errors) {
        this.errors.update(({ [key]: _cleared, ...rest }) => rest);
    }

    protected changeName(name: string) {
        this.change.emit(
            this.#slugEdited ? { name } : { name, slug: slugOf(name) },
        );
        this.#clear("name");
        if (!this.#slugEdited) this.#clear("slug");
    }

    protected changeSlug(slug: string) {
        this.#slugEdited = true;
        this.change.emit({ slug });
        this.#clear("slug");
    }

    protected changeSize(size: string | null) {
        this.change.emit({ size });
        this.#clear("size");
    }

    protected submit(event: SubmitEvent) {
        event.preventDefault();
        const found = detailsErrors(this.setup());
        this.errors.set(found);
        const first = (["name", "slug", "size"] as const).find(
            (key) => found[key],
        );
        if (first) {
            (event.currentTarget as HTMLFormElement)
                .querySelector<HTMLElement>(`[data-field="${first}"]`)
                ?.focus();
            return;
        }
        this.done.emit();
    }
}
