import { Component, computed, input, output } from "@angular/core";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
import {
    formatDate,
    isClosed,
    LAST_DAY,
    type PlainDate,
    type Slot,
    slotsOn,
    TIME_ZONES,
    type TimeZone,
    TODAY,
    timeIn,
} from "#/blocks/scheduling-01/data";
import { CalendarTemplateSimple } from "#/ui/calendar";
import { COMBOBOX } from "#/ui/combobox";
import { FIELD } from "#/ui/field";
import { LISTBOX } from "#/ui/listbox";

let ids = 0;

// The first stage: a date in the calendar (from today to 60 days ahead,
// weekends closed), its slots in the chosen time zone (a taken one is
// disabled), and Next once a slot is chosen. The zone is a Combobox: typing
// narrows the cities. Changing the zone rewrites the times, never the slot.
// React's is a fragment: the host is `contents` (`<div fuiSlotPicker>`).
@Component({
    selector: "[fuiSlotPicker]",
    imports: [
        CLICKABLE,
        TEXT,
        CalendarTemplateSimple,
        COMBOBOX,
        FIELD,
        LISTBOX,
    ],
    host: { class: "contents" },
    template: `
        <h2 fuiTextHeading data-stage-heading="pick" tabindex="-1" [class]="heading">Pick a date and time</h2>
        <div [class]="columns">
            <div
                fuiCalendarTemplateSimple
                [class]="calendar"
                [value]="date()"
                (valueChange)="dateChange.emit($event)"
                [min]="today"
                [max]="lastDay"
                [isDateUnavailable]="isClosed"
            ></div>
            <div [class]="times">
                <div fuiFieldRoot>
                    <label fuiFieldLabel>Time zone</label>
                    <ng-container
                        fuiComboboxRoot
                        [items]="zones"
                        [value]="zoneValue()"
                        (valueChange)="changeZone($event)"
                        [itemToStringLabel]="itemToStringLabel"
                        [isItemEqualToValue]="isItemEqualToValue"
                    >
                        <div fuiComboboxInputGroup>
                            <input fuiComboboxInput placeholder="Search a city…" />
                            <button fuiComboboxTrigger></button>
                        </div>
                        <ng-template fuiComboboxContent>
                            <div fuiComboboxList #list="fuiComboboxList" [class]="cities">
                                @for (option of asZones(list.entries()); track option.id) {
                                    <div fuiComboboxItem [value]="option">{{ option.label }}</div>
                                }
                            </div>
                            <div fuiComboboxEmpty>No city found.</div>
                        </ng-template>
                    </ng-container>
                </div>
                @if (date(); as date) {
                    <div fuiFieldRoot>
                        <label fuiFieldLabel [id]="id + '-slots'">{{ formatDate(date) }}</label>
                        <div
                            fuiListboxRoot
                            [attr.aria-labelledby]="id + '-slots'"
                            [value]="slot()?.id ?? null"
                            (valueChange)="changeSlot($event)"
                            [class]="slotList"
                        >
                            @for (option of slots(); track option.id) {
                                <div fuiListboxItem [value]="option.id" [disabled]="option.taken">
                                    {{ timeIn(option, zone(), date) }}
                                    @if (option.taken) {
                                        <span [class]="taken">Taken</span>
                                    }
                                </div>
                            }
                        </div>
                    </div>
                } @else {
                    <p [class]="lead">Pick a date to see its times.</p>
                }
                <button fuiClickableButton [class]="nextButton" [disabled]="!slot()" (click)="next.emit()">Next</button>
            </div>
        </div>
    `,
})
export class SlotPicker {
    protected readonly heading = "outline-none";
    protected readonly columns = "flex flex-col gap-6 @2xl:flex-row";
    protected readonly calendar = "self-center @2xl:self-start";
    protected readonly times = "flex min-w-0 flex-1 flex-col gap-4";
    protected readonly cities = "max-h-64 overflow-y-auto";
    protected readonly slotList = "max-h-64";
    protected readonly taken = "ms-auto text-xs";
    protected readonly lead = "text-sm text-palette-accent/85";
    protected readonly nextButton = "palette-neutral self-end";
    readonly date = input.required<PlainDate | null>();
    readonly slot = input.required<Slot | null>();
    readonly zone = input.required<string>();
    readonly dateChange = output<PlainDate | null>();
    readonly slotChange = output<Slot | null>();
    readonly zoneChange = output<string>();
    readonly next = output<void>();

    protected readonly id = `slot-picker-${++ids}`;
    protected readonly today = TODAY;
    protected readonly lastDay = LAST_DAY;
    protected readonly isClosed = isClosed;
    protected readonly zones = TIME_ZONES;
    protected readonly formatDate = formatDate;
    protected readonly timeIn = timeIn;
    protected readonly slots = computed(() => {
        const date = this.date();
        return date ? slotsOn(date) : [];
    });
    protected readonly zoneValue = computed(
        () => TIME_ZONES.find((option) => option.id === this.zone()) ?? null,
    );
    protected readonly itemToStringLabel = (option: TimeZone) => option.label;
    protected readonly isItemEqualToValue = (
        option: TimeZone,
        value: TimeZone,
    ) => option.id === value.id;

    /** The List's matches, typed as the Root's items. */
    protected asZones(entries: readonly unknown[]): TimeZone[] {
        return entries as TimeZone[];
    }

    protected changeZone(value: unknown) {
        const next = value as TimeZone | null;
        if (next) this.zoneChange.emit(next.id);
    }

    protected changeSlot(value: string | readonly string[] | null) {
        this.slotChange.emit(this.slots().find((s) => s.id === value) ?? null);
    }
}
