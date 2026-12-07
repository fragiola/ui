import { Component, input, output } from "@angular/core";
import { TEXT } from "#/atoms/text";
import { CALENDARS, type PlainDate } from "#/blocks/scheduling-02/data";
import { CALENDAR } from "#/ui/calendar";
import { CHECKBOX } from "#/ui/checkbox";
import { FIELD } from "#/ui/field";
import { Kbd } from "#/ui/kbd";

/** React's useId: the ids of the panel's heading and check boxes, per panel. */
let ids = 0;

// The side panel: what the block puts on top (the New event button, wide,
// its projected content), a month that moves the main view to the date
// picked (and follows it), the team's calendars, each a check box in its
// own palette that shows or hides its events, and how to move events from
// the keyboard. Narrow, the same panel is the Calendars drawer's body.
// `(dateChange)` hands over the date picked, `(visibleChange)` a calendar
// shown or hidden. A component that renders the panel's markup (`contents`).
@Component({
    selector: "[fuiCalendarSidebar]",
    imports: [TEXT, CALENDAR, CHECKBOX, FIELD, Kbd],
    host: { class: "contents" },
    // "resize&#32;it": the space as an entity, so the class guard
    // (tests/compile.test.ts) does not read the template as a class list
    // ("resize" is a utility); Angular renders the same text.
    template: `
        <div [class]="panel">
            <ng-content />
            <div
                fuiCalendarTemplateSimple
                aria-label="Go to date"
                [firstDayOfWeek]="1"
                [class]="month"
                [value]="date()"
                (valueChange)="pick($event)"
            ></div>
            <section [attr.aria-labelledby]="id + '-calendars'" [class]="section">
                <h2 fuiTextHeading [id]="id + '-calendars'" [class]="heading">Team calendars</h2>
                <ul [class]="list">
                    @for (calendar of calendars; track calendar.id) {
                        <li>
                            <div fuiFieldChoiceRoot>
                                <button
                                    fuiCheckboxRoot
                                    [id]="id + '-' + calendar.id"
                                    [class]="calendar.palette"
                                    [checked]="visible()[calendar.id] ?? true"
                                    (checkedChange)="visibleChange.emit({ calendarId: calendar.id, visible: $event })"
                                >
                                    <span fuiCheckboxIndicator></span>
                                </button>
                                <label fuiFieldLabel [for]="id + '-' + calendar.id">{{ calendar.title }}</label>
                            </div>
                        </li>
                    }
                </ul>
            </section>
            <p [class]="hint">On an event, <kbd fuiKbd>Space</kbd> grabs it, the arrows move it, <kbd fuiKbd>Shift</kbd> and the arrows resize&#32;it and <kbd fuiKbd>Enter</kbd> drops it.</p>
        </div>
    `,
})
export class CalendarSidebar {
    readonly date = input.required<PlainDate>();
    readonly visible = input.required<Record<string, boolean>>();
    readonly dateChange = output<PlainDate>();
    readonly visibleChange = output<{ calendarId: string; visible: boolean }>();

    protected readonly calendars = CALENDARS;
    protected readonly id = `scheduling-02-sidebar-${ids++}`;
    protected readonly panel = "flex flex-col gap-6";
    protected readonly month = "self-center";
    protected readonly section = "flex flex-col gap-3";
    protected readonly heading = "text-sm font-medium";
    protected readonly list = "flex flex-col gap-2.5";
    protected readonly hint = "text-xs text-palette-accent/85";

    protected pick(next: PlainDate | null): void {
        if (next) this.dateChange.emit(next);
    }
}
