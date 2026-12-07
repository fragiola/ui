import { Component, Directive, forwardRef } from "@angular/core";
import {
    DatePickerTrigger as DatePickerTriggerPrimitive,
    YearPickerRoot as YearPickerRootPrimitive,
} from "@fragiola/primitives-angular/year-picker";
import { LucideCalendar } from "@lucide/angular";
import {
    PICKER_INPUTS,
    PICKER_TRIGGER_TEMPLATE,
    PickerContentPart,
    PickerTriggerPart,
} from "#/ui/date-picker";

// YearPicker — a trigger and a popup holding a year calendar, in Angular
// (React's: ui/year-picker.tsx): a YearCalendar in the popup binds to the
// picker. `name` submits the year (`2026`).
//
// Its Trigger and Content are the DatePicker's (the part classes of
// ui/date-picker.ts), named `year-picker-*`; only the Root is its own.
//
//   <ng-container fuiYearPickerRoot [(value)]="value">   the picker's state, no element
//     <button fuiYearPickerTrigger>{{ label }}</button>
//     <ng-template fuiYearPickerContent aria-label="…">
//       <div fuiYearCalendarTemplateSimple></div>         a bound YearCalendar
//     </ng-template>
//   </ng-container>

/** Root — the picker's state (`[(value)]`, `[(open)]`, the calendar's options, the form's). It renders no element. */
@Directive({
    selector: "[fuiYearPickerRoot]",
    hostDirectives: [
        {
            directive: YearPickerRootPrimitive,
            inputs: [...PICKER_INPUTS.month, ...PICKER_INPUTS.value],
            outputs: PICKER_INPUTS.rootOutputs,
        },
    ],
})
export class YearPickerRoot {}

@Component({
    selector: "[fuiYearPickerTrigger]",
    imports: [LucideCalendar],
    hostDirectives: [DatePickerTriggerPrimitive],
    template: PICKER_TRIGGER_TEMPLATE,
})
export class YearPickerTrigger extends PickerTriggerPart {
    readonly slot = "year-picker";
}

@Directive({
    selector: "[fuiYearPickerContent]",
    providers: [
        {
            provide: PickerContentPart,
            useExisting: forwardRef(() => YearPickerContent),
        },
    ],
})
export class YearPickerContent extends PickerContentPart {
    readonly slot = "year-picker";
}

/** YearPicker's directives and components, for a component's `imports`. */
export const YEAR_PICKER = [
    YearPickerRoot,
    YearPickerTrigger,
    YearPickerContent,
] as const;
