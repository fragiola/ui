import { Component, Directive, forwardRef } from "@angular/core";
import { DatePickerTrigger as DatePickerTriggerPrimitive } from "@fragiola/primitives-angular/date-picker";
import { DateRangePickerInputRoot as DateRangePickerInputRootPrimitive } from "@fragiola/primitives-angular/date-range-picker-input";
import { LucideCalendar } from "@lucide/angular";
import {
    SEGMENT_PRIMITIVES,
    SegmentPart,
    segmentTemplates,
} from "#/ui/date-field";
import { PICKER_INPUTS, PickerContentPart } from "#/ui/date-picker";
import {
    TYPED_PICKER_INPUTS,
    TYPED_PICKER_TRIGGER_TEMPLATE,
    TypedPickerContentPart,
    TypedPickerTriggerPart,
} from "#/ui/date-picker-input";
import {
    RANGE_FIELD_INPUTS,
    RANGE_SEPARATOR_TEMPLATE,
    RangeSegmentInputPart,
    RangeSeparatorPart,
} from "#/ui/date-range-field";

// DateRangePickerInput — a date range picker typed into two ends'
// segments, in Angular (React's: ui/date-range-picker-input.tsx): each end
// is a Segments group (`range="start"` / `"end"`, each named by the
// consumer), one sequence across both, as the DateRangeField's; the trigger
// opens a bound RangeCalendar, whose choice fills both ends.
//
// The control is only its middle (rule 3): it goes in a `fuiFieldRow`.
// Segments, Segment and Separator are DateRangeField's parts, Trigger and
// Content the typed DatePicker's.
//
//   <ng-container fuiDateRangePickerInputRoot [(value)]="stay">
//     <div fuiFieldRow>
//       <div fuiDateRangePickerInputSegments range="start" aria-label="Check-in"></div>
//       <span fuiDateRangePickerInputSeparator></span>
//       <div fuiDateRangePickerInputSegments range="end" aria-label="Check-out"></div>
//       <button fuiDateRangePickerInputTrigger></button>   "Choose dates"
//     </div>
//     <ng-template fuiDateRangePickerInputContent aria-label="Choose stay">
//       <div fuiRangeCalendarTemplateSimple [visibleMonths]="2"></div>
//     </ng-template>
//   </ng-container>

const templates = segmentTemplates("DateRangePickerInput");

/** Root — the picker's and the segments' state (`[(value)]`, `granularity`, `min`, `name`, …). It renders no element. */
@Directive({
    selector: "[fuiDateRangePickerInputRoot]",
    hostDirectives: [
        {
            directive: DateRangePickerInputRootPrimitive,
            inputs: [
                ...PICKER_INPUTS.date,
                ...PICKER_INPUTS.value,
                ...TYPED_PICKER_INPUTS,
            ],
            outputs: PICKER_INPUTS.rootOutputs,
        },
    ],
})
export class DateRangePickerInputRoot {}

@Component({
    selector: "[fuiDateRangePickerInputSegment]",
    hostDirectives: SEGMENT_PRIMITIVES.segment,
    template: templates.segment,
})
export class DateRangePickerInputSegment extends SegmentPart {
    readonly slot = "date-range-picker-input";
}

/** Segments — one end's typed date (`range`: "start" or "end"). */
@Component({
    selector: "[fuiDateRangePickerInputSegments]",
    imports: [DateRangePickerInputSegment],
    hostDirectives: RANGE_FIELD_INPUTS.rangeInput,
    template: templates.input,
})
export class DateRangePickerInputSegments extends RangeSegmentInputPart {
    readonly slot = "date-range-picker-input";
    override readonly segmentsSlot = "segments";
}

@Component({
    selector: "[fuiDateRangePickerInputSeparator]",
    template: RANGE_SEPARATOR_TEMPLATE,
})
export class DateRangePickerInputSeparator extends RangeSeparatorPart {}

@Component({
    selector: "[fuiDateRangePickerInputTrigger]",
    imports: [LucideCalendar],
    hostDirectives: [DatePickerTriggerPrimitive],
    host: { "data-slot": "date-range-picker-input-trigger" },
    template: TYPED_PICKER_TRIGGER_TEMPLATE,
})
export class DateRangePickerInputTrigger extends TypedPickerTriggerPart {
    readonly label = "Choose dates";
}

@Directive({
    selector: "[fuiDateRangePickerInputContent]",
    providers: [
        {
            provide: PickerContentPart,
            useExisting: forwardRef(() => DateRangePickerInputContent),
        },
    ],
})
export class DateRangePickerInputContent extends TypedPickerContentPart {
    readonly slot = "date-range-picker-input";
}

/** DateRangePickerInput's directives and components, for a component's `imports`. */
export const DATE_RANGE_PICKER_INPUT = [
    DateRangePickerInputRoot,
    DateRangePickerInputSegments,
    DateRangePickerInputSegment,
    DateRangePickerInputSeparator,
    DateRangePickerInputTrigger,
    DateRangePickerInputContent,
] as const;
