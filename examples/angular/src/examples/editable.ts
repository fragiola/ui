import { Component, signal } from "@angular/core";
import { TEXT } from "#/components/atoms/text";
import { EDITABLE } from "#/components/ui/editable";

// A project's settings in the default look: its name is
// fuiEditableTemplateSimple, a text that becomes the field's box in place
// (the text does not move: the box only gains its stroke). Focusing it, or
// the pencil, starts the edit with the text selected; Enter or the check
// saves, Escape or the cross reverts, and the focus returns to the pencil.
// The description is composed from the parts: a double press (or its
// pencil, the keyboard's way) edits it, and leaving it saves. Each is named
// by its label through `aria-labelledby`. Then the states a reader needs:
// an empty value showing its placeholder, a read-only and a disabled one.
@Component({
    selector: "example-editable",
    imports: [EDITABLE, TEXT],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-md flex-col gap-5">
                <div class="flex flex-col gap-1.5">
                    <label fuiTextLabel id="project-name">Project name</label>
                    <div
                        fuiEditableTemplateSimple
                        aria-labelledby="project-name"
                        name="project"
                        defaultValue="Fragiola website"
                        (valueCommit)="saved.set($event.value)"
                    ></div>
                    <span class="text-xs text-palette-accent/85">{{
                        saved() === null
                            ? "Focus the name, or press the pencil, to rename it."
                            : "Saved “" + saved() + "”."
                    }}</span>
                </div>

                <div class="flex flex-col gap-1.5">
                    <label fuiTextLabel id="project-description">Description</label>
                    <div
                        fuiEditableRoot
                        activationMode="dblclick"
                        submitMode="blur"
                        placeholder="Add a description"
                        defaultValue="The marketing site and the docs, in one export."
                    >
                        <div fuiEditableArea>
                            <span fuiEditablePreview></span>
                            <input fuiEditableInput aria-labelledby="project-description" />
                        </div>
                        <button fuiEditableEditTrigger aria-label="Edit description"></button>
                    </div>
                    <span class="text-xs text-palette-accent/85">Double-click it, or press the pencil, to edit; leaving the field saves it.</span>
                </div>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div class="flex flex-wrap items-start gap-x-6 gap-y-3">
                    <div class="flex w-56 flex-col gap-1.5">
                        <label fuiTextLabel id="team-empty">Team</label>
                        <div fuiEditableTemplateSimple aria-labelledby="team-empty" placeholder="No team yet"></div>
                    </div>
                    <div class="flex w-56 flex-col gap-1.5">
                        <label fuiTextLabel id="owner-readonly">Owner, read-only</label>
                        <div fuiEditableTemplateSimple aria-labelledby="owner-readonly" defaultValue="Ada Lovelace" readOnly></div>
                    </div>
                    <div class="flex w-56 flex-col gap-1.5">
                        <label fuiTextLabel id="region-disabled">Region, disabled</label>
                        <div fuiEditableTemplateSimple aria-labelledby="region-disabled" defaultValue="eu-west-1" disabled></div>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class EditableExample {
    protected readonly saved = signal<string | null>(null);
}
