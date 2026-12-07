import {
    Component,
    computed,
    Directive,
    forwardRef,
    input,
} from "@angular/core";
import { DatePickerTrigger as DatePickerTriggerPrimitive } from "@fragiola/primitives-angular/date-picker";
import { DatePickerInputRoot as DatePickerInputRootPrimitive } from "@fragiola/primitives-angular/date-picker-input";
import { LucideCalendar } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import {
    DateSegmentInputPart,
    SEGMENT_PRIMITIVES,
    SegmentPart,
    segmentTemplates,
} from "#/ui/date-field";
import {
    PICKER_INPUTS,
    PickerContentPart,
    type PickerPlacement,
} from "#/ui/date-picker";

// DatePickerInput — a date picker typed into segments, in Angular (React's:
// ui/date-picker-input.tsx): the reader types the date into a DateField's
// segments, or opens the calendar with the trigger. Typing sets the value
// once the entry is complete and valid (else the value is `null` and the
// segments show `data-invalid`); the calendar fills the segments. One value,
// one form input, as the DatePicker's.
//
// The control is only its middle (rule 3): it goes in a `fuiFieldRow`.
// Segments and Segment are DateField's parts (ui/date-field.ts), Content
// the DatePicker's (ui/date-picker.ts), aligned to the trigger's end.
//
//   <ng-container fuiDatePickerInputRoot [(value)]="date">   the picker's and the
//     <div fuiFieldRow>                                       segments' state, no element
//       <div fuiDatePickerInputSegments aria-labelledby="arrival-label"></div>
//       <button fuiDatePickerInputTrigger></button>   a small ghost icon button at the
//     </div>                                          row's inline end, "Choose date"
//     <ng-template fuiDatePickerInputContent aria-label="Choose arrival date">
//       <div fuiCalendarTemplateSimple></div>
//     </ng-template>
//   </ng-container>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** The typed pickers' trigger: an icon button inside the row. */
export function inputTriggerClass(className?: ClassValue): string {
    return cn(
        clickable({ variant: "ghost", shape: "square", size: "sm" }),
        foundation.secondary(),
        "ms-auto me-0.5 shrink-0 self-center",
        className,
    );
}

/** The options a typed picker's Root adds to a date picker's. */
export const TYPED_PICKER_INPUTS = [
    "granularity",
    "placeholderValue",
    "hourCycle",
    "timeZone",
    "hideTimeZone",
    "disambiguation",
];

/**
 * A typed picker's Trigger: a small ghost icon button, named `label` unless
 * the consumer names it (`aria-label`), a calendar icon unless given content.
 */
@Directive({
    host: {
        "[attr.aria-label]": "ariaLabel() ?? label",
        "[class]": "classes()",
    },
})
export abstract class TypedPickerTriggerPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly ariaLabel = input<string | undefined>(undefined, {
        alias: "aria-label",
    });
    abstract readonly label: string;
    protected readonly classes = computed(() =>
        inputTriggerClass(this.userClass()),
    );
}

/** The typed trigger's template (both typed pickers'). */
export const TYPED_PICKER_TRIGGER_TEMPLATE = `<ng-content><svg lucideCalendar aria-hidden="true"></svg></ng-content>`;

/** A typed picker's Content: the DatePicker's, aligned to the trigger's end. */
@Directive()
export abstract class TypedPickerContentPart extends PickerContentPart {
    protected override readonly defaults: PickerPlacement = {
        align: "end",
        sideOffset: 4,
    };
}

// ─── DatePickerInput ────────────────────────────────────────────────────────

const templates = segmentTemplates("DatePickerInput");

/** Root — the picker's and the segments' state (`[(value)]`, `granularity`, `min`, `name`, …). It renders no element. */
@Directive({
    selector: "[fuiDatePickerInputRoot]",
    hostDirectives: [
        {
            directive: DatePickerInputRootPrimitive,
            inputs: [
                ...PICKER_INPUTS.date,
                ...PICKER_INPUTS.value,
                ...TYPED_PICKER_INPUTS,
            ],
            outputs: PICKER_INPUTS.rootOutputs,
        },
    ],
})
export class DatePickerInputRoot {}

@Component({
    selector: "[fuiDatePickerInputSegment]",
    hostDirectives: SEGMENT_PRIMITIVES.segment,
    template: templates.segment,
})
export class DatePickerInputSegment extends SegmentPart {
    readonly slot = "date-picker-input";
}

/** Segments — the typed date: DateField's Input (`field.segments`). */
@Component({
    selector: "[fuiDatePickerInputSegments]",
    imports: [DatePickerInputSegment],
    hostDirectives: SEGMENT_PRIMITIVES.input,
    template: templates.input,
})
export class DatePickerInputSegments extends DateSegmentInputPart {
    readonly slot = "date-picker-input";
    override readonly segmentsSlot = "segments";
}

@Component({
    selector: "[fuiDatePickerInputTrigger]",
    imports: [LucideCalendar],
    hostDirectives: [DatePickerTriggerPrimitive],
    host: { "data-slot": "date-picker-input-trigger" },
    template: TYPED_PICKER_TRIGGER_TEMPLATE,
})
export class DatePickerInputTrigger extends TypedPickerTriggerPart {
    readonly label = "Choose date";
}

@Directive({
    selector: "[fuiDatePickerInputContent]",
    providers: [
        {
            provide: PickerContentPart,
            useExisting: forwardRef(() => DatePickerInputContent),
        },
    ],
})
export class DatePickerInputContent extends TypedPickerContentPart {
    readonly slot = "date-picker-input";
}

/** DatePickerInput's directives and components, for a component's `imports`. */
export const DATE_PICKER_INPUT = [
    DatePickerInputRoot,
    DatePickerInputSegments,
    DatePickerInputSegment,
    DatePickerInputTrigger,
    DatePickerInputContent,
] as const;
