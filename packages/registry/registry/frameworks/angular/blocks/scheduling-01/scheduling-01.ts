import {
    afterNextRender,
    Component,
    computed,
    ElementRef,
    Injector,
    inject,
    input,
    signal,
} from "@angular/core";
import { Confirmation } from "#/blocks/scheduling-01/components/confirmation";
import { DetailsForm } from "#/blocks/scheduling-01/components/details-form";
import { MeetingSummary } from "#/blocks/scheduling-01/components/meeting-summary";
import { SlotPicker } from "#/blocks/scheduling-01/components/slot-picker";
import {
    DEFAULT_ZONE,
    type Guest,
    NO_GUEST,
    type PlainDate,
    type Slot,
} from "#/blocks/scheduling-01/data";
import { cn } from "#/lib/cn";
import { CARD } from "#/ui/card";

type Stage = "pick" | "details" | "done";

// Scheduling 01 — booking a meeting: the meeting beside a calendar (the
// next 60 days, weekends closed), the chosen date's time slots in the time
// zone the guest picks (some taken), then a details form (validated) and a
// confirmation that sums it up. Each stage puts the focus on its heading.
// On the fixtures in `data.ts`. Mount it in the app's booking route; it
// scrolls with the page. Narrower than 56rem the meeting goes above the
// calendar, and narrower than 42rem the slots go below it.
//
// A component on the consumer's element (`<div fuiScheduling01>`), the
// block's root; its one input is `class`, the palette channel
// (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiScheduling01]",
    imports: [CARD, MeetingSummary, SlotPicker, DetailsForm, Confirmation],
    host: { "[class]": "classes()" },
    template: `
        <div fuiCardRoot [class]="card">
            <div [class]="columns">
                <aside fuiMeetingSummary [date]="date()" [slot]="stage() === 'pick' ? null : slot()" [zone]="zone()"></aside>
                <div [class]="panel">
                    @if (stage() === "pick") {
                        <div
                            fuiSlotPicker
                            [date]="date()"
                            [slot]="slot()"
                            [zone]="zone()"
                            (dateChange)="changeDate($event)"
                            (slotChange)="slot.set($event)"
                            (zoneChange)="zone.set($event)"
                            (next)="go('details')"
                        ></div>
                    }
                    @if (stage() === "details" && slot(); as slot) {
                        <form
                            fuiDetailsForm
                            [guest]="guest()"
                            [slot]="slot"
                            (guestChange)="guest.set($event)"
                            (back)="go('pick')"
                            (booked)="go('done')"
                        ></form>
                    }
                    @if (stage() === "done" && slot(); as slot) {
                        <div fuiConfirmation [guest]="guest()" [slot]="slot" [zone]="zone()" (restart)="restart()"></div>
                    }
                </div>
            </div>
        </div>
    `,
})
export class Scheduling01 {
    protected readonly card = "w-full max-w-5xl py-0";
    protected readonly columns = "flex flex-col @4xl:flex-row";
    protected readonly panel = "flex min-w-0 flex-1 flex-col gap-6 p-6";
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface @container flex min-h-full w-full flex-col items-center bg-palette-base p-4 text-palette-contrast @3xl:p-10",
            this.userClass(),
        ),
    );

    protected readonly stage = signal<Stage>("pick");
    protected readonly date = signal<PlainDate | null>(null);
    protected readonly slot = signal<Slot | null>(null);
    protected readonly zone = signal(DEFAULT_ZONE);
    protected readonly guest = signal<Guest>(NO_GUEST);
    readonly #root = inject<ElementRef<HTMLElement>>(ElementRef);
    readonly #injector = inject(Injector);

    /** Moves to a stage, then the focus to its heading once it rendered (not on mount). */
    protected go(next: Stage) {
        this.stage.set(next);
        afterNextRender(
            () =>
                this.#root.nativeElement
                    .querySelector<HTMLElement>(
                        `[data-stage-heading="${next}"]`,
                    )
                    ?.focus(),
            { injector: this.#injector },
        );
    }

    protected changeDate(next: PlainDate | null) {
        this.date.set(next);
        this.slot.set(null);
    }

    protected restart() {
        this.date.set(null);
        this.slot.set(null);
        this.guest.set(NO_GUEST);
        this.go("pick");
    }
}
