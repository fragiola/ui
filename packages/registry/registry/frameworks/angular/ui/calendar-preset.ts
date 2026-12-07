import { computed, Directive, input } from "@angular/core";
import { CalendarPreset as CalendarPresetPrimitive } from "@fragiola/primitives-angular/calendar-preset";
import { calendar } from "#/families/calendar";
import { cn } from "#/lib/cn";

// CalendarPreset — a button that sets a calendar's value to a known date or
// range, in Angular (React's: ui/calendar-preset.tsx): "Today", "Last 7
// days". It goes anywhere inside a Calendar or RangeCalendar Root, inline or
// in a picker's popup, where a press is a choice (the popup closes). Its
// `value` is a date, a range, or a function of today returning one.
//
//   <div fuiCalendarPresetList aria-label="Presets">   a column of presets beside the calendar
//     <button fuiCalendarPresetItem [value]="lastWeek">Last 7 days</button>
//   </div>                                             one preset: a ghost row, `selected`
//                                                      when its value is the calendar's

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class CalendarPresetPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** List — a column of presets (`calendar.presets`). */
@Directive({
    selector: "[fuiCalendarPresetList]",
    host: { "data-slot": "calendar-preset-list", "[class]": "classes()" },
})
export class CalendarPresetList extends CalendarPresetPart {
    protected readonly own = calendar.presets();
}

/** Item — one preset (`calendar.preset`): `[value]` is a date, a range or a function of today. */
@Directive({
    selector: "[fuiCalendarPresetItem]",
    hostDirectives: [
        {
            directive: CalendarPresetPrimitive,
            inputs: ["calendarPreset: value"],
        },
    ],
    host: { "data-slot": "calendar-preset", "[class]": "classes()" },
})
export class CalendarPresetItem extends CalendarPresetPart {
    protected readonly own = calendar.preset();
}

/** CalendarPreset's directives, for a component's `imports`. */
export const CALENDAR_PRESET = [
    CalendarPresetList,
    CalendarPresetItem,
] as const;
