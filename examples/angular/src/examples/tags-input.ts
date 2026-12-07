import { Component, signal } from "@angular/core";
import { TEXT } from "#/components/atoms/text";
import { TAGS_INPUT } from "#/components/ui/tags-input";

// The surface-tier palettes: the neutral surface with one chromatic ring, so
// only the focus ring takes colour. Literal here because examples are
// published source (the code panel shows this file verbatim, with a copy
// button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

// An invitation's recipients in the default look: Enter, a comma or a paste
// adds addresses as tags (the same chips as a Combobox's), Backspace at the
// start and the arrows reach the tags, Backspace or Delete removes one, and
// a refused text stays in the field with the reason below it. The parts are
// composed here; the keywords below are fuiTagsInputTemplateSimple, editable
// by Enter or a double press on a tag. The control is named by its label
// through `aria-labelledby`. Then the disabled state, and last the same
// control in each surface-ring palette: only the focus ring changes.
@Component({
    selector: "example-tags-input",
    imports: [TAGS_INPUT, TEXT],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-md flex-col gap-5">
                <div class="flex flex-col gap-2">
                    <label fuiTextLabel id="recipients-label">Invite people</label>
                    <div
                        fuiTagsInputRoot
                        #recipients="fuiTagsInputRoot"
                        name="recipients"
                        [defaultValue]="invited"
                        [max]="5"
                        [validate]="isEmail"
                        (valueChange)="refused.set(null)"
                        (valueInvalid)="refuse($event)"
                    >
                        <div fuiTagsInputControl>
                            @for (email of recipients.tags(); track email; let index = $index) {
                                <div fuiTagsInputTag [index]="index">
                                    <span fuiTagsInputTagText>{{ email }}</span>
                                    <button fuiTagsInputTagRemove [attr.aria-label]="'Remove ' + email"></button>
                                </div>
                            }
                            <input fuiTagsInputInput aria-labelledby="recipients-label" placeholder="name&#64;example.com" />
                        </div>
                        <button fuiTagsInputClearTrigger aria-label="Clear recipients"></button>
                    </div>
                    @if (refused(); as reason) {
                        <span fuiTextError role="status">{{ reason }}</span>
                    } @else {
                        <span class="text-xs text-palette-accent/85">Press Enter or type a comma to add someone.</span>
                    }
                </div>

                <div class="flex flex-col gap-2">
                    <label fuiTextLabel id="keywords-label">Keywords</label>
                    <div
                        fuiTagsInputTemplateSimple
                        aria-labelledby="keywords-label"
                        [defaultValue]="keywords"
                        editable
                        placeholder="Add a keyword…"
                    ></div>
                </div>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <div class="flex w-72 flex-col gap-2">
                        <label fuiTextLabel id="locked-label">Labels, disabled</label>
                        <div fuiTagsInputTemplateSimple aria-labelledby="locked-label" [defaultValue]="locked" disabled></div>
                    </div>
                </div>
            </div>

            <!-- the same control, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    @for (palette of surfaceRing; track palette) {
                        <div
                            fuiTagsInputTemplateSimple
                            [aria-label]="'Tags, ' + palette"
                            [defaultValue]="tag"
                            [class]="'palette-' + palette + ' w-56'"
                        ></div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class TagsInputExample {
    protected readonly surfaceRing = SURFACE_RING;
    protected readonly isEmail = isEmail;
    protected readonly invited = ["ada@example.com", "grace@example.com"];
    protected readonly keywords = ["design", "accessibility", "rtl"];
    protected readonly locked = ["billing", "urgent"];
    protected readonly tag = ["tag"];
    protected readonly refused = signal<string | null>(null);

    protected refuse({
        value,
        details,
    }: {
        value: string;
        details: { cause: string };
    }): void {
        this.refused.set(
            details.cause === "duplicate"
                ? `${value} is already invited.`
                : details.cause === "max"
                  ? "Up to 5 people at a time."
                  : `${value} is not an email address.`,
        );
    }
}
