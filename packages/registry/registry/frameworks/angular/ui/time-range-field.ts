import { Component, Directive } from "@angular/core";
import { TimeRangeFieldRoot as TimeRangeFieldRootPrimitive } from "@fragiola/primitives-angular/time-range-field";
import {
    DATE_FIELD_INPUTS,
    SEGMENT_PRIMITIVES,
    SegmentPart,
    SegmentRootPart,
    segmentTemplates,
} from "#/ui/date-field";
import {
    RANGE_FIELD_INPUTS,
    RANGE_SEPARATOR_TEMPLATE,
    RangeSegmentInputPart,
    RangeSeparatorPart,
} from "#/ui/date-range-field";

// TimeRangeField — a start and an end time typed in segments, in Angular
// (React's: ui/time-range-field.tsx): the DateRangeField's sequence over two
// `PlainTime`s; an end before the start makes the range invalid
// (`palette-danger` by inheritance).
//
// Its parts are DateRangeField's (the part classes of ui/date-field.ts and
// ui/date-range-field.ts), named `time-range-field-*`; it goes in a
// `fuiFieldRow`.
//
//   <div fuiFieldRow>
//     <div fuiTimeRangeFieldRoot [(value)]="hours">
//       <div fuiTimeRangeFieldInput range="start" aria-label="Opens"></div>
//       <span fuiTimeRangeFieldSeparator></span>
//       <div fuiTimeRangeFieldInput range="end" aria-label="Closes"></div>
//     </div>
//   </div>

const templates = segmentTemplates("TimeRangeField");

/** Root — the range's state (`[(value)]`, `granularity`, `hourCycle`, …), the control's area. */
@Directive({
    selector: "[fuiTimeRangeFieldRoot]",
    hostDirectives: [
        {
            directive: TimeRangeFieldRootPrimitive,
            inputs: [...RANGE_FIELD_INPUTS.base, ...DATE_FIELD_INPUTS.time],
            outputs: DATE_FIELD_INPUTS.rootOutputs,
        },
    ],
    host: { "data-slot": "time-range-field" },
})
export class TimeRangeFieldRoot extends SegmentRootPart {}

@Component({
    selector: "[fuiTimeRangeFieldSegment]",
    hostDirectives: SEGMENT_PRIMITIVES.segment,
    template: templates.segment,
})
export class TimeRangeFieldSegment extends SegmentPart {
    readonly slot = "time-range-field";
}

/** Input — one end: `range` is "start" or "end". */
@Component({
    selector: "[fuiTimeRangeFieldInput]",
    imports: [TimeRangeFieldSegment],
    hostDirectives: RANGE_FIELD_INPUTS.rangeInput,
    template: templates.input,
})
export class TimeRangeFieldInput extends RangeSegmentInputPart {
    readonly slot = "time-range-field";
}

@Component({
    selector: "[fuiTimeRangeFieldSeparator]",
    template: RANGE_SEPARATOR_TEMPLATE,
})
export class TimeRangeFieldSeparator extends RangeSeparatorPart {}

/** TimeRangeField's directives and components, for a component's `imports`. */
export const TIME_RANGE_FIELD = [
    TimeRangeFieldRoot,
    TimeRangeFieldInput,
    TimeRangeFieldSegment,
    TimeRangeFieldSeparator,
] as const;
