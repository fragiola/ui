import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, Directive, inject, input } from "@angular/core";
import {
    type DayCell,
    CalendarMoreDirective as MorePrimitive,
    type MoreState,
} from "@fragiola/calendar-angular";
import { schedule } from "#/families/schedule";
import { TemplatePart } from "#/lib/base";
import { cn } from "#/lib/cn";
import { POPOVER } from "#/ui/popover";
import { type ClassName, withClass } from "./parts";

// Pieces the package leaves to the app, as parts, in Angular (React's:
// ui/event-calendar/layout.tsx): what a day, an event, the time axis and a
// list day show around the package's elements (a day's header and number,
// an event's title and time, the all-day label, the box of the slot rows
// and the columns, a list day's heading, an empty list) and a "+N more"
// that opens a Popover of the registry's. They render what they are given:
// titles and dates are the app's data.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** The top of a month's day: its DayNumber, then its More. */
@Directive({
    selector: "[fuiEventCalendarDayHeader]",
    host: { "data-slot": "event-calendar-day-header", "[class]": "classes()" },
})
export class EventCalendarDayHeader {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(schedule.dayHeader(), this.userClass()),
    );
}

/**
 * A day's number (`[day]`'s day of the month unless given content): today's
 * is `current` — the foundation's `data-active`, as the date picker's item
 * — and a day outside the month secondary.
 */
@Component({
    selector: "[fuiEventCalendarDayNumber]",
    host: {
        "data-slot": "event-calendar-day-number",
        "[attr.data-active]": "day().today ? '' : null",
        "[class]": "classes()",
    },
    template: `<ng-content>{{ number() }}</ng-content>`,
})
export class EventCalendarDayNumber {
    /** the day, from Days' template */
    readonly day = input.required<DayCell>();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly number = computed(() =>
        Number(this.day().date.slice(8)),
    );
    protected readonly classes = computed(() =>
        cn(schedule.dayNumber(), this.userClass()),
    );
}

/**
 * The all-day row's label, in the axis: "All day" unless given content.
 * Hidden from assistive technology: the row's days are its cells.
 */
@Component({
    selector: "[fuiEventCalendarAllDayLabel]",
    host: {
        "data-slot": "event-calendar-all-day-label",
        "aria-hidden": "true",
        "[class]": "classes()",
    },
    template: `<ng-content>All day</ng-content>`,
})
export class EventCalendarAllDayLabel {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(schedule.allDayLabel(), this.userClass()),
    );
}

/**
 * The box the SlotRows and the Columns' layer share, inside the Scroller:
 * the layer is laid over the rows in it.
 */
@Directive({
    selector: "[fuiEventCalendarBody]",
    host: { "data-slot": "event-calendar-body", "[class]": "classes()" },
})
export class EventCalendarBody {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(schedule.body(), this.userClass()),
    );
}

/** An event's title, truncated. */
@Directive({
    selector: "[fuiEventCalendarEventTitle]",
    host: {
        "data-slot": "event-calendar-event-title",
        "[class]": "classes()",
    },
})
export class EventCalendarEventTitle {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(schedule.eventTitle(), this.userClass()),
    );
}

/** An event's time, secondary. */
@Directive({
    selector: "[fuiEventCalendarEventTime]",
    host: { "data-slot": "event-calendar-event-time", "[class]": "classes()" },
})
export class EventCalendarEventTime {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(schedule.eventTime(), this.userClass()),
    );
}

/**
 * A list day's heading, before its ListDay: sticking to the top while its
 * events scroll.
 */
@Directive({
    selector: "[fuiEventCalendarListHeading]",
    host: {
        "data-slot": "event-calendar-list-heading",
        "[class]": "classes()",
    },
})
export class EventCalendarListHeading {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(schedule.listHeading(), this.userClass()),
    );
}

/** What an empty list shows (List's `state().empty`): "No events" unless given content. */
@Component({
    selector: "[fuiEventCalendarEmpty]",
    host: { "data-slot": "event-calendar-empty", "[class]": "classes()" },
    template: `<ng-content>No events</ng-content>`,
})
export class EventCalendarEmpty {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(schedule.empty(), this.userClass()),
    );
}

/** The More, the Popover's trigger, and the Popover around a MorePopover's template. */
@Component({
    selector: "fui-event-calendar-more-popover-frame",
    imports: [MorePrimitive, POPOVER, NgTemplateOutlet],
    host: { class: "contents" },
    template: `<ng-template calendarMore let-more><ng-container fuiPopoverRoot><button fuiPopoverTrigger [class]="part.classes(more)">+{{ more.hiddenCount }} more</button><ng-template fuiPopoverContent [showClose]="false" align="start" [class]="popover"><ng-container [ngTemplateOutlet]="part.template" [ngTemplateOutletContext]="{ $implicit: more }" /></ng-template></ng-container></ng-template>`,
})
class MorePopoverFrame {
    protected readonly part = inject(EventCalendarMorePopover);
    protected readonly popover = schedule.morePopover();
}

/**
 * A day's "+N more" that opens a Popover of the registry's, on the
 * consumer's `<ng-template>`: the More (labelled `+N more`) is the
 * Popover's trigger, and the template renders what it opens from its state
 * (`let-state`) — the hidden events' ids and the day
 * (`hiddenOccurrenceIds`, `date`), React's `content`. The Root's
 * `(moreClick)` still hears the press. The popover's children are created
 * when it opens, as React mounts them.
 *
 *   <ng-template fuiEventCalendarMorePopover let-state>
 *     <h3 fuiEventCalendarListHeading>{{ dayOf(state.date) }}</h3>
 *     …
 *   </ng-template>
 */
@Directive({ selector: "[fuiEventCalendarMorePopover]" })
export class EventCalendarMorePopover extends TemplatePart {
    readonly userClass = input<ClassName<MoreState>>("", { alias: "class" });
    protected readonly frame = MorePopoverFrame;

    /** The trigger's classes: the More's member, then the consumer's. */
    classes(state: MoreState): string {
        return withClass(schedule.more(), this.userClass(), state);
    }
}
