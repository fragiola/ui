import { Component, input, linkedSignal, output } from "@angular/core";
import { CLICKABLE } from "#/atoms/clickable";
import { ATOMS_FIELDS } from "#/atoms/fields";
import type { Card, PlainDate } from "#/blocks/project-02/data";
import { DATE_PICKER } from "#/ui/date-picker";
import { DIALOG } from "#/ui/dialog";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { TAGS_INPUT } from "#/ui/tags-input";

type Draft = {
    title: string;
    description: string;
    labels: string[];
    due: PlainDate | null;
};

const draftOf = (card: Card | null): Draft => ({
    title: card?.title ?? "",
    description: card?.description ?? "",
    labels: [...(card?.labels ?? [])],
    due: card?.due ?? null,
});

/** React's useId: the fields' ids, per dialog. */
let ids = 0;

// A card's dialog: its title (required), its description, its labels
// (typed, Enter or a comma adds one) and its due date. Opened from code: a
// card's title or its menu's Edit (`open`, `card`, `(openChange)`). Saving
// hands the card back to the `save` output (React's `onSave`), which
// closes it; the focus goes back to what opened it. A component that
// renders the dialog (`contents`).
@Component({
    selector: "[fuiCardDialog]",
    imports: [
        CLICKABLE,
        ATOMS_FIELDS,
        DATE_PICKER,
        DIALOG,
        FIELD,
        Form,
        TAGS_INPUT,
    ],
    host: { class: "contents" },
    template: `
        <ng-container fuiDialogRoot [open]="open()" (openChange)="openChange.emit($event)">
            <ng-template fuiDialogPortal>
                <div fuiDialogBackdrop></div>
                <div fuiDialogContent>
                    <form fuiForm novalidate [class]="bare" (submit)="submit($event)">
                        <div fuiDialogHeader>
                            <h2 fuiDialogTitle>Edit card</h2>
                            <p fuiDialogDescription>Its title, what it is about, its labels and when it is due.</p>
                        </div>
                        <div fuiDialogBody [class]="stack">
                            <div fuiFieldRoot [invalid]="!!error()">
                                <label fuiFieldLabel>Title</label>
                                <div fuiFieldRow>
                                    <div fuiFieldBody>
                                        <input
                                            fuiInput
                                            name="title"
                                            autocomplete="off"
                                            [value]="draft().title"
                                            (valueChange)="changeTitle($event)"
                                        />
                                    </div>
                                </div>
                                @if (error(); as message) {
                                    <span *fuiFieldError="true">{{ message }}</span>
                                }
                            </div>
                            <div fuiFieldRoot>
                                <label fuiFieldLabel>Description</label>
                                <div fuiFieldRow>
                                    <div fuiFieldBody>
                                        <textarea
                                            fuiTextarea
                                            name="description"
                                            rows="3"
                                            placeholder="What is it about?"
                                            [value]="draft().description"
                                            (valueChange)="change({ description: $event })"
                                        ></textarea>
                                    </div>
                                </div>
                            </div>
                            <div fuiFieldRoot>
                                <label fuiFieldLabel [attr.for]="id + '-labels'">Labels</label>
                                <div
                                    fuiTagsInputTemplateSimple
                                    [id]="id + '-labels'"
                                    [value]="draft().labels"
                                    (valueChange)="changeLabels($event)"
                                    placeholder="Add a label…"
                                ></div>
                                <p fuiFieldDescription>Enter or a comma adds one: Bug, Feature, Design, Docs, Infra.</p>
                            </div>
                            <div fuiFieldRoot>
                                <label fuiFieldLabel [id]="id + '-due-label'">Due date</label>
                                <div
                                    fuiDatePickerTemplateSimple
                                    [id]="id + '-due-trigger'"
                                    [aria-labelledby]="id + '-due-label ' + id + '-due-trigger'"
                                    [value]="draft().due"
                                    (valueChange)="changeDue($event)"
                                    placeholder="No due date"
                                ></div>
                            </div>
                        </div>
                        <div fuiDialogFooter>
                            <button fuiDialogClose variant="outline" size="md">Cancel</button>
                            <button fuiClickableButton type="submit" [class]="primary">Save card</button>
                        </div>
                    </form>
                </div>
            </ng-template>
        </ng-container>
    `,
})
export class CardDialog {
    readonly open = input.required<boolean>();
    readonly card = input.required<Card | null>();
    readonly openChange = output<boolean>();
    readonly save = output<Card>();

    protected readonly bare = "contents";
    protected readonly stack = "flex flex-col gap-4";
    protected readonly primary = "palette-neutral";
    protected readonly id = `project-02-card-${ids++}`;

    // A new card to edit, or opening, starts a new draft; closing keeps
    // it while the dialog leaves.
    private readonly opening = () => ({ card: this.card(), open: this.open() });
    protected readonly draft = linkedSignal<
        { card: Card | null; open: boolean },
        Draft
    >({
        source: this.opening,
        computation: ({ card, open }, previous) =>
            open || !previous ? draftOf(card) : previous.value,
    });
    protected readonly error = linkedSignal<{ open: boolean }, string>({
        source: this.opening,
        computation: ({ open }, previous) =>
            open || !previous ? "" : previous.value,
    });

    protected change(patch: Partial<Draft>): void {
        this.draft.update((current) => ({ ...current, ...patch }));
    }

    protected changeTitle(title: string): void {
        this.change({ title });
        this.error.set("");
    }

    protected changeLabels(labels: unknown): void {
        this.change({ labels: labels as string[] });
    }

    protected changeDue(due: unknown): void {
        this.change({ due: (due as PlainDate | null) ?? null });
    }

    protected submit(event: Event): void {
        event.preventDefault();
        const card = this.card();
        if (!card) return;
        const draft = this.draft();
        if (!draft.title.trim()) {
            this.error.set("Give the card a title.");
            (event.currentTarget as HTMLFormElement)
                .querySelector<HTMLInputElement>('[name="title"]')
                ?.focus();
            return;
        }
        this.save.emit({
            ...card,
            title: draft.title.trim(),
            description: draft.description.trim(),
            labels: draft.labels,
            due: draft.due,
        });
    }
}
