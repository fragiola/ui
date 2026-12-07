import { Component, Directive, forwardRef } from "@angular/core";
import {
    DatePickerTrigger as DatePickerTriggerPrimitive,
    YearRangePickerRoot as YearRangePickerRootPrimitive,
} from "@fragiola/primitives-angular/year-range-picker";
import { LucideCalendar } from "@lucide/angular";
import {
    PICKER_INPUTS,
    PICKER_TRIGGER_TEMPLATE,
    PickerContentPart,
    PickerTriggerPart,
} from "#/ui/date-picker";

// YearRangePicker — a trigger and a popup holding a year range calendar, in
// Angular (React's: ui/year-range-picker.tsx): a YearRangeCalendar in the
// popup binds to the picker. `name` submits the interval (`2020/2024`).
//
// Its Trigger and Content are the DatePicker's (the part classes of
// ui/date-picker.ts), named `year-range-picker-*`; only the Root is its own.
//
//   <ng-container fuiYearRangePickerRoot [(value)]="value">   the picker's state, no element
//     <button fuiYearRangePickerTrigger>{{ label }}</button>
//     <ng-template fuiYearRangePickerContent aria-label="…">
//       <div fuiYearRangeCalendarTemplateSimple></div>         a bound YearRangeCalendar
//     </ng-template>
//   </ng-container>

/** Root — the picker's state (`[(value)]`, `[(open)]`, the calendar's options, the form's). It renders no element. */
@Directive({
    selector: "[fuiYearRangePickerRoot]",
    hostDirectives: [
        {
            directive: YearRangePickerRootPrimitive,
            inputs: [...PICKER_INPUTS.month, ...PICKER_INPUTS.value],
            outputs: PICKER_INPUTS.rootOutputs,
        },
    ],
})
export class YearRangePickerRoot {}

@Component({
    selector: "[fuiYearRangePickerTrigger]",
    imports: [LucideCalendar],
    hostDirectives: [DatePickerTriggerPrimitive],
    template: PICKER_TRIGGER_TEMPLATE,
})
export class YearRangePickerTrigger extends PickerTriggerPart {
    readonly slot = "year-range-picker";
}

@Directive({
    selector: "[fuiYearRangePickerContent]",
    providers: [
        {
            provide: PickerContentPart,
            useExisting: forwardRef(() => YearRangePickerContent),
        },
    ],
})
export class YearRangePickerContent extends PickerContentPart {
    readonly slot = "year-range-picker";
}

/** YearRangePicker's directives and components, for a component's `imports`. */
export const YEAR_RANGE_PICKER = [
    YearRangePickerRoot,
    YearRangePickerTrigger,
    YearRangePickerContent,
] as const;
