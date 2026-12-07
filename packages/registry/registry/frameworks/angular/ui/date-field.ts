import {
    Component,
    computed,
    Directive,
    inject,
    input,
    type Signal,
} from "@angular/core";
import {
    DateFieldInput as DateFieldInputPrimitive,
    DateFieldRoot as DateFieldRootPrimitive,
    DateFieldSegment as DateFieldSegmentPrimitive,
    type DateSegment,
} from "@fragiola/primitives-angular/date-field";
import { field } from "#/families/field";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// DateField — a date typed in segments, in Angular (React's:
// ui/date-field.tsx): each segment is a spinbutton the digits fill (focus
// moves on when no further digit fits), the arrows step, Backspace erases,
// Left and Right move between segments. `granularity` adds the time's
// segments; `min`, `max` and `isDateUnavailable` make a value invalid;
// `name` submits it (ISO 8601).
//
// The control is only its middle (rule 3): it goes in a `fuiFieldRow`,
// which draws the box, the height and the focus ring. An invalid value (out
// of range, unavailable) carries `data-invalid`, so the segments turn
// `palette-danger` by inheritance.
//
// React's `segmentParts.create(N, slot, input)` writes Input and Segment
// once over a namespace; in Angular they are this file's part classes
// (`SegmentInputPart`, `SegmentPart`, each part's `data-slot` from the
// namespace's `slot`) and the templates of `segmentTemplates(prefix)`, which
// TimeField, DateRangeField, TimeRangeField and the typed pickers extend.
//
//   <div fuiFieldRow>
//     <div fuiDateFieldRoot [(value)]="date" name="birth-date">   the control's area
//       <div fuiDateFieldInput aria-labelledby="birth-date-label"></div>
//     </div>                     the segments' group; a Segment per segment unless given content:
//   </div>                       <span fuiDateFieldSegment [segment]="segment"></span>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A field's Root: the control's area inside the row. */
export function segmentRootClass(className?: ClassValue): string {
    return cn(field.body(), "items-center", className);
}

/** The inputs a date or time field's Root forwards (the time fields take fewer). */
export const DATE_FIELD_INPUTS = {
    base: ["hourCycle", "locale", "required", "readOnly", "disabled", "name"],
    date: [
        "value",
        "defaultValue",
        "granularity",
        "placeholderValue",
        "min",
        "max",
        "isDateUnavailable",
        "calendar",
        "timeZone",
        "hideTimeZone",
        "disambiguation",
    ],
    time: [
        "value",
        "defaultValue",
        "granularity",
        "placeholderValue",
        "min",
        "max",
    ],
    rootOutputs: ["valueChange", "valueChangeDetails"],
};

/** A part named after its namespace: `slot` is its `data-slot`s' prefix (`time-field`). */
@Directive({ host: { "[class]": "classes()" } })
export abstract class SegmentStyledPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    abstract readonly slot: string;
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** A field's Root: the control's area (`field.body`). Its `data-slot` is the item's own. */
@Directive({ host: { "[class]": "classes()" } })
export abstract class SegmentRootPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        segmentRootClass(this.userClass()),
    );
}

/**
 * Segment — one segment (`field.segment`): the focused one `highlighted`, a
 * placeholder and a literal secondary text. Its text unless given content.
 */
@Directive({ host: { "[attr.data-slot]": "slot + '-segment'" } })
export abstract class SegmentPart extends SegmentStyledPart {
    readonly segment = inject(DateFieldSegmentPrimitive).segment;
    protected readonly own = "";
    protected override readonly classes = computed(() => {
        const segment = this.segment();
        return cn(
            field.segment(),
            segment.placeholder || segment.type === "literal"
                ? foundation.secondary()
                : undefined,
            this.userClass(),
        );
    });
}

/**
 * Input — the segments' group (`field.segments`): the control's marker, type
 * and padding, laid out inline (the locale's order in RTL). `segmentsSlot`
 * names its `data-slot` after the namespace's (`input`, or `segments` in a
 * typed picker).
 */
@Directive({
    host: { "[attr.data-slot]": "slot + '-' + segmentsSlot" },
})
export abstract class SegmentInputPart extends SegmentStyledPart {
    protected readonly own: ClassValue = field.segments();
    readonly segmentsSlot: string = "input";
    abstract readonly segments: Signal<DateSegment[]>;
}

/** An Input over Fragiola Primitives' DateFieldInput (one date or time). */
@Directive()
export abstract class DateSegmentInputPart extends SegmentInputPart {
    readonly segments = inject(DateFieldInputPrimitive).segments;
}

/**
 * The templates of the parts that render markup, for a namespace's
 * directives (`DateField` → `fuiDateFieldSegment`, …).
 */
export function segmentTemplates(prefix: string) {
    return {
        segment: `<ng-content>{{ segment().text }}</ng-content>`,
        input: `<ng-content>@for (segment of segments(); track segment.index) {<span fui${prefix}Segment [segment]="segment"></span>}</ng-content>`,
    };
}

/** The primitives the segment parts compose, with the inputs they forward. */
export const SEGMENT_PRIMITIVES = {
    segment: [
        {
            directive: DateFieldSegmentPrimitive,
            inputs: ["dateFieldSegment: segment"],
        },
    ],
    input: [DateFieldInputPrimitive],
};

// ─── DateField ──────────────────────────────────────────────────────────────

const templates = segmentTemplates("DateField");

/** Root — the field's state (`[(value)]`, `granularity`, `min`, `max`, `name`, …), the control's area. */
@Directive({
    selector: "[fuiDateFieldRoot]",
    hostDirectives: [
        {
            directive: DateFieldRootPrimitive,
            inputs: [...DATE_FIELD_INPUTS.base, ...DATE_FIELD_INPUTS.date],
            outputs: DATE_FIELD_INPUTS.rootOutputs,
        },
    ],
    host: { "data-slot": "date-field" },
})
export class DateFieldRoot extends SegmentRootPart {}

@Component({
    selector: "[fuiDateFieldSegment]",
    hostDirectives: SEGMENT_PRIMITIVES.segment,
    template: templates.segment,
})
export class DateFieldSegment extends SegmentPart {
    readonly slot = "date-field";
}

@Component({
    selector: "[fuiDateFieldInput]",
    imports: [DateFieldSegment],
    hostDirectives: SEGMENT_PRIMITIVES.input,
    template: templates.input,
})
export class DateFieldInput extends DateSegmentInputPart {
    readonly slot = "date-field";
}

/** DateField's directives and components, for a component's `imports`. */
export const DATE_FIELD = [
    DateFieldRoot,
    DateFieldInput,
    DateFieldSegment,
] as const;
