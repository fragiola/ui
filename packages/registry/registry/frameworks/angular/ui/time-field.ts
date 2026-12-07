import { Component, Directive } from "@angular/core";
import { TimeFieldRoot as TimeFieldRootPrimitive } from "@fragiola/primitives-angular/time-field";
import {
    DATE_FIELD_INPUTS,
    DateSegmentInputPart,
    SEGMENT_PRIMITIVES,
    SegmentPart,
    SegmentRootPart,
    segmentTemplates,
} from "#/ui/date-field";

// TimeField — a time typed in segments, in Angular (React's:
// ui/time-field.tsx): hours, minutes (`granularity="second"` adds seconds)
// and, on a 12-hour clock, the day period, typed and stepped as DateField's.
// Its value is a `PlainTime`.
//
// Its Input and Segment are DateField's (the part classes of
// ui/date-field.ts), named `time-field-*`; it goes in a `fuiFieldRow`, which
// draws the box.
//
//   <div fuiFieldRow>
//     <div fuiTimeFieldRoot [(value)]="time">
//       <div fuiTimeFieldInput aria-label="Start time"></div>
//     </div>
//   </div>

const templates = segmentTemplates("TimeField");

/** Root — the field's state (`[(value)]`, `granularity`, `hourCycle`, …), the control's area. */
@Directive({
    selector: "[fuiTimeFieldRoot]",
    hostDirectives: [
        {
            directive: TimeFieldRootPrimitive,
            inputs: [...DATE_FIELD_INPUTS.base, ...DATE_FIELD_INPUTS.time],
            outputs: DATE_FIELD_INPUTS.rootOutputs,
        },
    ],
    host: { "data-slot": "time-field" },
})
export class TimeFieldRoot extends SegmentRootPart {}

@Component({
    selector: "[fuiTimeFieldSegment]",
    hostDirectives: SEGMENT_PRIMITIVES.segment,
    template: templates.segment,
})
export class TimeFieldSegment extends SegmentPart {
    readonly slot = "time-field";
}

@Component({
    selector: "[fuiTimeFieldInput]",
    imports: [TimeFieldSegment],
    hostDirectives: SEGMENT_PRIMITIVES.input,
    template: templates.input,
})
export class TimeFieldInput extends DateSegmentInputPart {
    readonly slot = "time-field";
}

/** TimeField's directives and components, for a component's `imports`. */
export const TIME_FIELD = [
    TimeFieldRoot,
    TimeFieldInput,
    TimeFieldSegment,
] as const;
