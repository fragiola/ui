import { Component, computed, input, output } from "@angular/core";
import { LucideCalendarCheck } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
import {
    type Guest,
    HOST,
    type Slot,
    TIME_ZONES,
    whenIn,
} from "#/blocks/scheduling-01/data";
import { FeaturedIcon } from "#/ui/featured-icon";

// The last stage: the booking summed up (what, with whom, when in the
// guest's zone, where the invitation goes, their notes), and a way to book
// another time. The host is the column (`<div fuiConfirmation>`).
@Component({
    selector: "[fuiConfirmation]",
    imports: [CLICKABLE, TEXT, FeaturedIcon, LucideCalendarCheck],
    host: { class: "flex flex-col items-center gap-4 py-6 text-center" },
    template: `
        <span fuiFeaturedIcon [class]="mark">
            <svg lucideCalendarCheck></svg>
        </span>
        <div [class]="titles">
            <h2 fuiTextHeading data-stage-heading="done" tabindex="-1" [class]="heading">You are booked, {{ firstName() }}</h2>
            <p [class]="lead">A calendar invitation is on its way.</p>
        </div>
        <dl [class]="summary">
            @for (row of rows(); track row[0]) {
                <div [class]="entry">
                    <dt [class]="term">{{ row[0] }}</dt>
                    <dd [class]="value">{{ row[1] }}</dd>
                </div>
            }
        </dl>
        <button fuiClickableButton variant="outline" (click)="restart.emit()">Book another time</button>
    `,
})
export class Confirmation {
    protected readonly mark = "palette-green size-12";
    protected readonly titles = "flex flex-col gap-1";
    protected readonly heading = "outline-none";
    protected readonly lead = "text-sm text-palette-accent/85";
    protected readonly summary =
        "grid w-full max-w-md grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-start text-sm";
    protected readonly entry = "contents";
    protected readonly term = "text-palette-accent/85";
    protected readonly value = "min-w-0 break-words font-medium";
    readonly guest = input.required<Guest>();
    readonly slot = input.required<Slot>();
    readonly zone = input.required<string>();
    readonly restart = output<void>();

    protected readonly firstName = computed(
        () => this.guest().name.trim().split(/\s+/)[0],
    );
    protected readonly rows = computed<[string, string][]>(() => {
        const zone = this.zone();
        const guest = this.guest();
        const label = TIME_ZONES.find((z) => z.id === zone)?.label ?? zone;
        const rows: [string, string][] = [
            ["What", `${HOST.meeting}, ${HOST.minutes} minutes`],
            ["With", HOST.name],
            ["When", `${whenIn(this.slot(), zone)} (${label})`],
            ["Invitation to", guest.email.trim()],
        ];
        if (guest.notes.trim()) rows.push(["Notes", guest.notes.trim()]);
        return rows;
    });
}
