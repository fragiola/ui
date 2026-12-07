import { Component, signal } from "@angular/core";
import { TAG_GROUP } from "#/components/ui/tag-group";

// The surface-tier palettes: the neutral surface with one chromatic ring, so
// only the focus ring and the chosen tag's fill take colour. Literal here
// because examples are published source (the code panel shows this file
// verbatim, with a copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

const TOPICS = [
    { value: "design", label: "Design" },
    { value: "engineering", label: "Engineering" },
    { value: "research", label: "Research" },
    { value: "marketing", label: "Marketing" },
    { value: "support", label: "Support" },
];

const STATUSES = [
    { value: "open", label: "Open" },
    { value: "closed", label: "Closed" },
    { value: "archived", label: "Archived" },
];

// A board's topic filter in the default look: one tab stop, the arrows,
// Home and End move through the tags, Space, Enter or a press toggles one
// (a chosen tag is `checked`, the `ring` fill), and Delete, Backspace or a
// tag's remove button removes it from the filter (the app removes it in
// `(remove)`, and the focus moves on). The tags are the same chips as a
// Combobox's and a Tags Input's. Then a single choice from
// fuiTagGroupTemplateSimple with a disabled tag, and last the same group in
// each surface-ring palette.
@Component({
    selector: "example-tag-group",
    imports: [TAG_GROUP],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-md flex-col gap-3">
                <div fuiTagGroupRoot selectionMode="multiple" [(value)]="chosen" removable (remove)="remove($event.value)">
                    <span fuiTagGroupLabel>Topics</span>
                    <div fuiTagGroupList>
                        @for (topic of topics(); track topic.value) {
                            <div fuiTagGroupTag [value]="topic.value">
                                <div fuiTagGroupTagCell>{{ topic.label }}<button fuiTagGroupRemoveButton [attr.aria-label]="'Remove ' + topic.label"></button></div>
                            </div>
                        }
                    </div>
                    @if (topics().length === 0) {
                        <p class="text-sm text-palette-accent/85">No topics left. <button type="button" class="underline underline-offset-4" (click)="topics.set(all)">Restore them</button></p>
                    }
                </div>
                <p class="text-sm text-palette-accent/85">{{
                    chosen().length ? "Showing " + chosen().length + " of " + topics().length + " topics." : "Showing every topic."
                }}</p>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <div
                        fuiTagGroupTemplateSimple
                        label="Status"
                        selectionMode="single"
                        [defaultValue]="open"
                        [disabledKeys]="archived"
                        [tags]="statuses"
                    ></div>
                </div>
            </div>

            <!-- the same group, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    @for (palette of surfaceRing; track palette) {
                        <div
                            fuiTagGroupTemplateSimple
                            [aria-label]="'Size, ' + palette"
                            selectionMode="single"
                            [defaultValue]="medium"
                            [tags]="sizes"
                            [class]="'palette-' + palette"
                        ></div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class TagGroupExample {
    protected readonly surfaceRing = SURFACE_RING;
    protected readonly all = TOPICS;
    protected readonly topics = signal(TOPICS);
    protected readonly chosen = signal<readonly string[]>(["design"]);
    protected readonly statuses = STATUSES;
    protected readonly open = ["open"];
    protected readonly archived = ["archived"];
    protected readonly sizes = ["S", "M", "L"];
    protected readonly medium = ["M"];

    protected remove(value: string): void {
        this.topics.update((all) => all.filter((t) => t.value !== value));
        this.chosen.update((all) => all.filter((v) => v !== value));
    }
}
