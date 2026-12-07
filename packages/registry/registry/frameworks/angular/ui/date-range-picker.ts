import { Component, Directive, forwardRef } from "@angular/core";
import {
    DatePickerTrigger as DatePickerTriggerPrimitive,
    DateRangePickerRoot as DateRangePickerRootPrimitive,
} from "@fragiola/primitives-angular/date-range-picker";
import { LucideCalendar } from "@lucide/angular";
import {
    PICKER_INPUTS,
    PICKER_TRIGGER_TEMPLATE,
    PickerContentPart,
    PickerTriggerPart,
} from "#/ui/date-picker";

// DateRangePicker — a trigger and a popup holding a range calendar, in
// Angular (React's: ui/date-range-picker.tsx): a RangeCalendar in the popup
// without a value of its own binds to the picker; the second choice sets the
// range, closes the popup and returns the focus to the trigger. `name`
// submits the ISO 8601 interval (`start/end`). Presets in the popup are
// choices too.
//
// Its Trigger and Content are the DatePicker's (the part classes of
// ui/date-picker.ts), named `date-range-picker-*`; only the Root is its own.
//
//   <ng-container fuiDateRangePickerRoot [(value)]="value">   the picker's state, no element
//     <button fuiDateRangePickerTrigger>{{ label }}</button>
//     <ng-template fuiDateRangePickerContent aria-label="…">
//       <div fuiRangeCalendarTemplateSimple></div>         a bound RangeCalendar
//     </ng-template>
//   </ng-container>

/** Root — the picker's state (`[(value)]`, `[(open)]`, the calendar's options, the form's). It renders no element. */
@Directive({
    selector: "[fuiDateRangePickerRoot]",
    hostDirectives: [
        {
            directive: DateRangePickerRootPrimitive,
            inputs: [...PICKER_INPUTS.date, ...PICKER_INPUTS.value],
            outputs: PICKER_INPUTS.rootOutputs,
        },
    ],
})
export class DateRangePickerRoot {}

@Component({
    selector: "[fuiDateRangePickerTrigger]",
    imports: [LucideCalendar],
    hostDirectives: [DatePickerTriggerPrimitive],
    template: PICKER_TRIGGER_TEMPLATE,
})
export class DateRangePickerTrigger extends PickerTriggerPart {
    readonly slot = "date-range-picker";
}

@Directive({
    selector: "[fuiDateRangePickerContent]",
    providers: [
        {
            provide: PickerContentPart,
            useExisting: forwardRef(() => DateRangePickerContent),
        },
    ],
})
export class DateRangePickerContent extends PickerContentPart {
    readonly slot = "date-range-picker";
}

/** DateRangePicker's directives and components, for a component's `imports`. */
export const DATE_RANGE_PICKER = [
    DateRangePickerRoot,
    DateRangePickerTrigger,
    DateRangePickerContent,
] as const;
