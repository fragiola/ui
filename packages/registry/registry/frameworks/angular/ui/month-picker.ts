import { Component, Directive, forwardRef } from "@angular/core";
import {
    DatePickerTrigger as DatePickerTriggerPrimitive,
    MonthPickerRoot as MonthPickerRootPrimitive,
} from "@fragiola/primitives-angular/month-picker";
import { LucideCalendar } from "@lucide/angular";
import {
    PICKER_INPUTS,
    PICKER_TRIGGER_TEMPLATE,
    PickerContentPart,
    PickerTriggerPart,
} from "#/ui/date-picker";

// MonthPicker — a trigger and a popup holding a month calendar, in Angular
// (React's: ui/month-picker.tsx): a MonthCalendar in the popup without a
// value of its own binds to the picker. `name` submits the month (`2026-11`).
//
// Its Trigger and Content are the DatePicker's (the part classes of
// ui/date-picker.ts), named `month-picker-*`; only the Root is its own.
//
//   <ng-container fuiMonthPickerRoot [(value)]="value">   the picker's state, no element
//     <button fuiMonthPickerTrigger>{{ label }}</button>
//     <ng-template fuiMonthPickerContent aria-label="…">
//       <div fuiMonthCalendarTemplateSimple></div>         a bound MonthCalendar
//     </ng-template>
//   </ng-container>

/** Root — the picker's state (`[(value)]`, `[(open)]`, the calendar's options, the form's). It renders no element. */
@Directive({
    selector: "[fuiMonthPickerRoot]",
    hostDirectives: [
        {
            directive: MonthPickerRootPrimitive,
            inputs: [...PICKER_INPUTS.month, ...PICKER_INPUTS.value],
            outputs: PICKER_INPUTS.rootOutputs,
        },
    ],
})
export class MonthPickerRoot {}

@Component({
    selector: "[fuiMonthPickerTrigger]",
    imports: [LucideCalendar],
    hostDirectives: [DatePickerTriggerPrimitive],
    template: PICKER_TRIGGER_TEMPLATE,
})
export class MonthPickerTrigger extends PickerTriggerPart {
    readonly slot = "month-picker";
}

@Directive({
    selector: "[fuiMonthPickerContent]",
    providers: [
        {
            provide: PickerContentPart,
            useExisting: forwardRef(() => MonthPickerContent),
        },
    ],
})
export class MonthPickerContent extends PickerContentPart {
    readonly slot = "month-picker";
}

/** MonthPicker's directives and components, for a component's `imports`. */
export const MONTH_PICKER = [
    MonthPickerRoot,
    MonthPickerTrigger,
    MonthPickerContent,
] as const;
