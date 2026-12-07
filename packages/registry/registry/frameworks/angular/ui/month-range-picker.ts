import { Component, Directive, forwardRef } from "@angular/core";
import {
    DatePickerTrigger as DatePickerTriggerPrimitive,
    MonthRangePickerRoot as MonthRangePickerRootPrimitive,
} from "@fragiola/primitives-angular/month-range-picker";
import { LucideCalendar } from "@lucide/angular";
import {
    PICKER_INPUTS,
    PICKER_TRIGGER_TEMPLATE,
    PickerContentPart,
    PickerTriggerPart,
} from "#/ui/date-picker";

// MonthRangePicker — a trigger and a popup holding a month range calendar, in
// Angular (React's: ui/month-range-picker.tsx): a MonthRangeCalendar in the
// popup binds to the picker. `name` submits the interval (`2026-03/2026-06`).
//
// Its Trigger and Content are the DatePicker's (the part classes of
// ui/date-picker.ts), named `month-range-picker-*`; only the Root is its own.
//
//   <ng-container fuiMonthRangePickerRoot [(value)]="value">   the picker's state, no element
//     <button fuiMonthRangePickerTrigger>{{ label }}</button>
//     <ng-template fuiMonthRangePickerContent aria-label="…">
//       <div fuiMonthRangeCalendarTemplateSimple></div>         a bound MonthRangeCalendar
//     </ng-template>
//   </ng-container>

/** Root — the picker's state (`[(value)]`, `[(open)]`, the calendar's options, the form's). It renders no element. */
@Directive({
    selector: "[fuiMonthRangePickerRoot]",
    hostDirectives: [
        {
            directive: MonthRangePickerRootPrimitive,
            inputs: [...PICKER_INPUTS.month, ...PICKER_INPUTS.value],
            outputs: PICKER_INPUTS.rootOutputs,
        },
    ],
})
export class MonthRangePickerRoot {}

@Component({
    selector: "[fuiMonthRangePickerTrigger]",
    imports: [LucideCalendar],
    hostDirectives: [DatePickerTriggerPrimitive],
    template: PICKER_TRIGGER_TEMPLATE,
})
export class MonthRangePickerTrigger extends PickerTriggerPart {
    readonly slot = "month-range-picker";
}

@Directive({
    selector: "[fuiMonthRangePickerContent]",
    providers: [
        {
            provide: PickerContentPart,
            useExisting: forwardRef(() => MonthRangePickerContent),
        },
    ],
})
export class MonthRangePickerContent extends PickerContentPart {
    readonly slot = "month-range-picker";
}

/** MonthRangePicker's directives and components, for a component's `imports`. */
export const MONTH_RANGE_PICKER = [
    MonthRangePickerRoot,
    MonthRangePickerTrigger,
    MonthRangePickerContent,
] as const;
