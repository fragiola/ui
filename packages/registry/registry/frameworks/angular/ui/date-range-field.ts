import { Component, computed, Directive, inject, input } from "@angular/core";
import {
    DateRangeFieldInput as DateRangeFieldInputPrimitive,
    DateRangeFieldRoot as DateRangeFieldRootPrimitive,
} from "@fragiola/primitives-angular/date-range-field";
import { field } from "#/families/field";
import { cn } from "#/lib/cn";
import {
    DATE_FIELD_INPUTS,
    SEGMENT_PRIMITIVES,
    SegmentInputPart,
    SegmentPart,
    SegmentRootPart,
    segmentTemplates,
} from "#/ui/date-field";

// DateRangeField — a start and an end date typed in segments, in Angular
// (React's: ui/date-range-field.tsx): the two ends are one sequence (a
// completed start goes on into the end), each end an Input named by the
// consumer (`aria-label="Start date"`). An end before the start, out of
// range or unavailable makes the range invalid: every segment carries
// `data-invalid` and turns `palette-danger` by inheritance.
//
// Its Input and Segment are DateField's (the part classes of
// ui/date-field.ts); it goes in a `fuiFieldRow`, which draws one box around
// both ends.
//
//   <div fuiFieldRow>
//     <div fuiDateRangeFieldRoot [(value)]="range">       the control's area
//       <div fuiDateRangeFieldInput range="start" aria-label="Start date"></div>
//       <span fuiDateRangeFieldSeparator></span>          the dash, hidden from
//       <div fuiDateRangeFieldInput range="end" aria-label="End date"></div>
//     </div>                                              assistive technology
//   </div>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** The inputs a range field's Root forwards (the time range field takes fewer). */
export const RANGE_FIELD_INPUTS = {
    base: [
        "hourCycle",
        "locale",
        "required",
        "readOnly",
        "disabled",
        "startName",
        "endName",
    ],
    rangeInput: [
        { directive: DateRangeFieldInputPrimitive, inputs: ["range"] },
    ],
};

/** One end's Input, over Fragiola Primitives' DateRangeFieldInput (`range`: "start" or "end"). */
@Directive()
export abstract class RangeSegmentInputPart extends SegmentInputPart {
    readonly segments = inject(DateRangeFieldInputPrimitive).segments;
}

/**
 * Separator — the dash between a range's ends (`field.separator`), hidden
 * from assistive technology (each Input carries its own name); "–" unless
 * given content. TimeRangeField and the typed range picker share it.
 */
@Directive({
    host: {
        "aria-hidden": "true",
        "data-slot": "date-range-field-separator",
        "[class]": "classes()",
    },
})
export abstract class RangeSeparatorPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(field.separator(), this.userClass()),
    );
}

/** The separator's template: the dash unless given content. */
export const RANGE_SEPARATOR_TEMPLATE = `<ng-content>–</ng-content>`;

// ─── DateRangeField ─────────────────────────────────────────────────────────

const templates = segmentTemplates("DateRangeField");

/** Root — the range's state (`[(value)]`, `min`, `max`, `startName`, `endName`, …), the control's area. */
@Directive({
    selector: "[fuiDateRangeFieldRoot]",
    hostDirectives: [
        {
            directive: DateRangeFieldRootPrimitive,
            inputs: [...RANGE_FIELD_INPUTS.base, ...DATE_FIELD_INPUTS.date],
            outputs: DATE_FIELD_INPUTS.rootOutputs,
        },
    ],
    host: { "data-slot": "date-range-field" },
})
export class DateRangeFieldRoot extends SegmentRootPart {}

@Component({
    selector: "[fuiDateRangeFieldSegment]",
    hostDirectives: SEGMENT_PRIMITIVES.segment,
    template: templates.segment,
})
export class DateRangeFieldSegment extends SegmentPart {
    readonly slot = "date-range-field";
}

/** Input — one end: `range` is "start" or "end". */
@Component({
    selector: "[fuiDateRangeFieldInput]",
    imports: [DateRangeFieldSegment],
    hostDirectives: RANGE_FIELD_INPUTS.rangeInput,
    template: templates.input,
})
export class DateRangeFieldInput extends RangeSegmentInputPart {
    readonly slot = "date-range-field";
}

@Component({
    selector: "[fuiDateRangeFieldSeparator]",
    template: RANGE_SEPARATOR_TEMPLATE,
})
export class DateRangeFieldSeparator extends RangeSeparatorPart {}

/** DateRangeField's directives and components, for a component's `imports`. */
export const DATE_RANGE_FIELD = [
    DateRangeFieldRoot,
    DateRangeFieldInput,
    DateRangeFieldSegment,
    DateRangeFieldSeparator,
] as const;
