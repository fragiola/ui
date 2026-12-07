import { DOCUMENT, NgTemplateOutlet } from "@angular/common";
import {
    Component,
    computed,
    Directive,
    forwardRef,
    inject,
    input,
} from "@angular/core";
import {
    DATE_PICKER as DATE_PICKER_STATE,
    DatePickerPopup,
    DatePickerPortal,
    DatePickerPositioner,
    DatePickerRoot as DatePickerRootPrimitive,
    DatePickerTrigger as DatePickerTriggerPrimitive,
    type PlainDate,
} from "@fragiola/primitives-angular/date-picker";
import { LucideCalendar } from "@lucide/angular";
import { field } from "#/families/field";
import { foundation } from "#/families/foundation";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS, TemplatePart } from "#/lib/base";
import { cn } from "#/lib/cn";
import { CalendarTemplateSimple } from "#/ui/calendar";

// DatePicker — a trigger and a popup holding a calendar, in Angular (React's:
// ui/date-picker.tsx): the trigger opens a non-modal dialog whose calendar
// takes the focus on the value (else today); a choice sets the value, closes
// the popup and returns the focus to the trigger, as Escape and Tab out do.
// A Calendar rendered in the popup without a value of its own binds to the
// picker. `name` submits the value (ISO 8601); `required`, `disabled` and
// `readOnly` are a form control's.
//
// React's `pickerParts.create(N, slot)` writes Trigger and Content once over
// a namespace; in Angular they are this file's part classes
// (`PickerTriggerPart`, `PickerContentPart`, each part's `data-slot` from
// the namespace's `slot`), which DateRangePicker, the month and year pickers
// and the typed pickers extend over Fragiola Primitives' shared picker
// parts. Content is a directive on the consumer's `<ng-template>`: the
// calendar is created when the popup opens, inside Portal, Positioner and
// Popup, as React mounts it.
//
//   <ng-container fuiDatePickerRoot [(value)]="date">   the picker's state, no element
//     <button fuiDatePickerTrigger>{{ label }}</button>
//                         a field row as a button (`field.row` with the `field-control`
//                         marker): a calendar icon, then the consumer's content
//     <ng-template fuiDatePickerContent aria-label="Choose date">
//       <div fuiCalendarTemplateSimple></div>   the popup (`popup.content`), below the
//     </ng-template>                            trigger at its start; a bound calendar
//   </ng-container>
//
//   <div fuiDatePickerTemplateSimple [(value)]="date" placeholder="Pick a date"></div>
//                         the common date picker: the trigger showing the value (or
//                         `placeholder`) and a bound Calendar in the popup. Its element
//                         is `contents`; `class`, `id` and the name go to the trigger.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

type Side = "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
type Align = "start" | "center" | "end";

/** Where a Content opens, against its trigger. */
export type PickerPlacement = {
    side?: Side;
    align?: Align;
    sideOffset?: number;
    alignOffset?: number;
};

/** A picker's trigger: a field row that opens the popup. */
export function pickerTriggerClass(className?: ClassValue): string {
    return cn(
        field.row(),
        `
        field-control min-h-control cursor-pointer flex-nowrap items-center
        gap-2 px-3 text-start
        [&_svg:not([class*='size-'])]:size-icon
        `,
        className,
    );
}

/** The inputs and outputs each picker's Root forwards. */
export const PICKER_INPUTS = {
    /** A day picker's options (DatePicker, DateRangePicker and the typed pickers). */
    date: [
        "open",
        "defaultOpen",
        "min",
        "max",
        "isDateUnavailable",
        "locale",
        "firstDayOfWeek",
        "visibleMonths",
        "calendar",
        "name",
        "required",
        "disabled",
        "readOnly",
    ],
    /** A month or year picker's options. */
    month: [
        "open",
        "defaultOpen",
        "locale",
        "columns",
        "calendar",
        "name",
        "required",
        "disabled",
        "readOnly",
        "min",
        "max",
        "isUnavailable",
    ],
    value: ["value", "defaultValue"],
    rootOutputs: [
        "openChange",
        "openChangeDetails",
        "openChangeComplete",
        "valueChange",
        "valueChangeDetails",
    ],
};

/** Trigger — a field row as a button: a calendar icon, then the consumer's content. */
@Directive({
    host: { "[attr.data-slot]": "slot + '-trigger'", "[class]": "classes()" },
})
export abstract class PickerTriggerPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    abstract readonly slot: string;
    protected readonly classes = computed(() =>
        pickerTriggerClass(this.userClass()),
    );
    protected readonly icon = foundation.secondary();
    /** The consumer's content: the row's rest, cut with an ellipsis. */
    protected readonly text = "min-w-0 flex-1 truncate";
}

/** The trigger's template (every picker's). */
export const PICKER_TRIGGER_TEMPLATE = `<svg lucideCalendar aria-hidden="true" [class]="icon"></svg><span [class]="text"><ng-content /></span>`;

/**
 * Content — the Portal, the Positioner and the Popup in one, around the
 * consumer's `<ng-template>`: the `popup.content` overlay (no surface of its
 * own), below the trigger at its start, 4px away. The namespace's directive
 * provides itself as PickerContentPart; the frame below renders it.
 */
@Directive()
export abstract class PickerContentPart extends TemplatePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly side = input<Side | undefined>(undefined);
    readonly align = input<Align | undefined>(undefined);
    readonly sideOffset = input<number | undefined>(undefined);
    readonly alignOffset = input<number | undefined>(undefined);
    readonly collisionPadding = input<number | undefined>(undefined);
    readonly anchor = input<Element | null | undefined>(undefined);
    /** The popup's name (React's Content passes it to the Popup). */
    readonly ariaLabel = input<string | undefined>(undefined, {
        alias: "aria-label",
    });
    readonly ariaLabelledby = input<string | undefined>(undefined, {
        alias: "aria-labelledby",
    });
    abstract readonly slot: string;
    /** The namespace's placement where the consumer gives none. */
    protected readonly defaults: PickerPlacement = {
        align: "start",
        sideOffset: 4,
    };
    readonly placement = computed<PickerPlacement>(() => ({
        side: this.side() ?? this.defaults.side,
        align: this.align() ?? this.defaults.align,
        sideOffset: this.sideOffset() ?? this.defaults.sideOffset,
        alignOffset: this.alignOffset() ?? this.defaults.alignOffset,
    }));
    readonly padding = computed(
        () => this.collisionPadding() ?? POSITIONER_DEFAULTS.collisionPadding,
    );
    readonly classes = computed(() =>
        cn(popup.content(), "w-auto p-3", this.userClass()),
    );
    protected readonly frame = PickerFrame;
}

/** The portal, positioner and popup of every picker's Content. */
@Component({
    selector: "fui-picker-frame",
    imports: [
        DatePickerPortal,
        DatePickerPositioner,
        DatePickerPopup,
        NgTemplateOutlet,
    ],
    host: { class: "contents" },
    template: `<ng-container *datePickerPortal><div datePickerPositioner class="z-50 outline-none" [collisionPadding]="content.padding()" [side]="content.placement().side" [align]="content.placement().align" [sideOffset]="content.placement().sideOffset" [alignOffset]="content.placement().alignOffset" [anchor]="content.anchor()"><div datePickerPopup [attr.data-slot]="content.slot + '-content'" [attr.aria-label]="content.ariaLabel()" [attr.aria-labelledby]="content.ariaLabelledby()" [class]="content.classes()"><ng-container [ngTemplateOutlet]="content.template" /></div></div></ng-container>`,
})
class PickerFrame {
    protected readonly content = inject(PickerContentPart);
}

// ─── DatePicker ─────────────────────────────────────────────────────────────

const ROOT = [
    {
        directive: DatePickerRootPrimitive,
        inputs: [...PICKER_INPUTS.date, ...PICKER_INPUTS.value],
        outputs: PICKER_INPUTS.rootOutputs,
    },
];

/** Root — the picker's state (`[(value)]`, `[(open)]`, the calendar's options, the form's). It renders no element. */
@Directive({ selector: "[fuiDatePickerRoot]", hostDirectives: ROOT })
export class DatePickerRoot {}

@Component({
    selector: "[fuiDatePickerTrigger]",
    imports: [LucideCalendar],
    hostDirectives: [DatePickerTriggerPrimitive],
    template: PICKER_TRIGGER_TEMPLATE,
})
export class DatePickerTrigger extends PickerTriggerPart {
    readonly slot = "date-picker";
}

@Directive({
    selector: "[fuiDatePickerContent]",
    providers: [
        {
            provide: PickerContentPart,
            useExisting: forwardRef(() => DatePickerContent),
        },
    ],
})
export class DatePickerContent extends PickerContentPart {
    readonly slot = "date-picker";
}

/**
 * A date in the calendar's locale (`Intl`, medium style): the picker's
 * `locale`, else the document's `lang`, else `en-US`. Written in UTC, so
 * years 0–99 stay themselves. With a `calendar` system, compose the trigger
 * yourself.
 */
function formatDate(date: PlainDate, locale: string): string {
    const at = new Date(Date.UTC(2000, date.month - 1, date.day));
    at.setUTCFullYear(date.year);
    return new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        timeZone: "UTC",
    }).format(at);
}

/**
 * Template.Simple — the common date picker: the trigger shows the value (or
 * `placeholder`), the popup a bound Calendar. Every Root input is forwarded;
 * `class` goes to the trigger, and so do its `id` and its name
 * (`aria-labelledby`, `aria-label`), which leave this `contents` element.
 */
@Component({
    selector: "[fuiDatePickerTemplateSimple]",
    imports: [DatePickerTrigger, DatePickerContent, CalendarTemplateSimple],
    hostDirectives: ROOT,
    host: {
        class: "contents",
        "[attr.id]": "null",
        "[attr.aria-label]": "null",
        "[attr.aria-labelledby]": "null",
    },
    template: `<button fuiDatePickerTrigger [class]="userClass()" [attr.id]="id()" [attr.aria-label]="ariaLabel()" [attr.aria-labelledby]="ariaLabelledby()">@if (shown(); as date) {<ng-container>{{ date }}</ng-container>} @else {<span [class]="secondary">{{ placeholder() }}</span>}</button><ng-template fuiDatePickerContent aria-label="Choose date"><div fuiCalendarTemplateSimple></div></ng-template>`,
})
export class DatePickerTemplateSimple {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly placeholder = input("Pick a date");
    readonly id = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined, {
        alias: "aria-label",
    });
    readonly ariaLabelledby = input<string | undefined>(undefined, {
        alias: "aria-labelledby",
    });
    readonly #picker = inject(DATE_PICKER_STATE);
    readonly #lang = inject(DOCUMENT).documentElement.lang || undefined;
    protected readonly secondary = foundation.secondary();
    /** The value, formatted in the picker's locale (`null` with none). */
    protected readonly shown = computed(() => {
        const value = this.#picker.value() as PlainDate | null;
        return value
            ? formatDate(
                  value,
                  this.#picker.options().locale ?? this.#lang ?? "en-US",
              )
            : null;
    });
}

/** DatePicker's directives and components, for a component's `imports`. */
export const DATE_PICKER = [
    DatePickerRoot,
    DatePickerTrigger,
    DatePickerContent,
    DatePickerTemplateSimple,
] as const;
