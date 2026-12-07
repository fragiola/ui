import { Component, computed, input, output } from "@angular/core";
import type { Segment } from "#/blocks/data-03/data";
import { SELECT } from "#/ui/select";

// The saved segments: choosing one loads its name and its query into the
// builder (`load`, React's `onLoad`). A new segment, not saved yet, shows
// the placeholder. A component that renders the select (`contents`).
@Component({
    selector: "[fuiSavedSegments]",
    imports: [SELECT],
    host: { class: "contents" },
    template: `
        <ng-container fuiSelectRoot [items]="items()" [value]="value()" (valueChange)="choose($event)">
            <button fuiSelectTrigger aria-label="Saved segments" [class]="trigger">
                <span fuiSelectValue placeholder="Saved segments"></span>
            </button>
            <ng-template fuiSelectContent>
                @for (segment of segments(); track segment.id) {
                    <div fuiSelectItem [value]="segment.id">{{ segment.name }}</div>
                }
            </ng-template>
        </ng-container>
    `,
})
export class SavedSegments {
    readonly segments = input.required<readonly Segment[]>();
    readonly value = input.required<string | null>();
    /** A saved segment chosen (React's onLoad). */
    readonly load = output<Segment>();

    protected readonly trigger = "w-full @xl:w-72";
    protected readonly items = computed(() =>
        this.segments().map((segment) => ({
            value: segment.id,
            label: segment.name,
        })),
    );

    protected choose(id: unknown): void {
        const segment = this.segments().find((each) => each.id === id);
        if (segment) this.load.emit(segment);
    }
}
