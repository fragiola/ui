import {
    DatePicker as DatePickerPrimitive,
    type PlainDate,
} from "@fragiola/primitives-vue/date-picker";
import { CalendarIcon } from "@lucide/vue";
import {
    type Component,
    defineComponent,
    type HTMLAttributes,
    h,
    mergeProps,
    onMounted,
    type PropType,
    ref,
    type SlotsType,
} from "vue";
import { field } from "#/families/field";
import { foundation } from "#/families/foundation";
import { popup } from "#/families/popup";
import { POSITIONER_DEFAULTS } from "#/lib/base";
import { cn } from "#/lib/cn";
import { Calendar } from "#/ui/calendar";

// DatePicker — a trigger and a popup holding a calendar, in Vue (React's:
// ui/date-picker.tsx): the trigger opens a non-modal dialog whose calendar
// takes the focus on the value (else today); a choice sets the value, closes
// the popup and returns the focus to the trigger, as Escape and Tab out do.
// A Calendar rendered in the popup without a value of its own binds to the
// picker. `name` submits the value (ISO 8601); `required`, `disabled` and
// `read-only` are a form control's.
//
// `pickerParts.create` writes Trigger and Content once over an injected
// namespace: DateRangePicker, the month and year pickers and the typed
// pickers use the same parts with their own Root.
//
//   Root      the picker's state (`v-model:value`, `v-model:open`), no element
//   Trigger   a field row as a button (`field.row` with the `field-control`
//             marker, as the select trigger): a calendar icon, then the
//             consumer's content (the formatted value, or a placeholder)
//   Content   the popup: Portal, Positioner and Popup in one, the
//             `popup.content` overlay, below the trigger at its start; name
//             it (`aria-label="Choose date"`)
//   Template.Simple  the common date picker: the trigger showing the value
//             (or `placeholder`) and a bound Calendar in the popup.

type Side = "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
type Align = "start" | "center" | "end";

const classProp = {
    class: {
        type: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
        required: false,
    },
};

// Slots stay untyped: each is the primitive's, forwarded as it is.
const anySlots = Object as SlotsType<Record<string, unknown>>;

type SlotFunction = (scope?: unknown) => unknown;

/** A picker's trigger: a field row that opens the popup. */
function triggerClass(className: unknown): string {
    return cn(
        field.row(),
        `
        field-control min-h-control cursor-pointer flex-nowrap items-center
        gap-2 px-3 text-start
        [&_svg:not([class*='size-'])]:size-icon
        `,
        className as string,
    );
}

/** The styled Trigger and Content over a picker namespace's parts. */
function createPickerParts(
    N: Record<"Trigger" | "Portal" | "Positioner" | "Popup", Component>,
    slot: string,
) {
    const Trigger = defineComponent({
        name: "PickerTrigger",
        props: classProp,
        slots: anySlots,
        setup(props, { slots }) {
            return () =>
                h(
                    N.Trigger,
                    {
                        "data-slot": `${slot}-trigger`,
                        class: triggerClass(props.class),
                    },
                    {
                        ...slots,
                        default: (scope: unknown) => [
                            h(CalendarIcon, {
                                "aria-hidden": "true",
                                class: foundation.secondary(),
                            }),
                            h(
                                "span",
                                { class: "min-w-0 flex-1 truncate" },
                                (slots.default as SlotFunction | undefined)?.(
                                    scope,
                                ) as never,
                            ),
                        ],
                    },
                );
        },
    });

    // The consumer's attributes (its name, its listeners) land on the
    // popup, not on the portal.
    const Content = defineComponent({
        name: "PickerContent",
        inheritAttrs: false,
        props: {
            ...classProp,
            side: { type: String as PropType<Side>, default: undefined },
            align: { type: String as PropType<Align>, default: "start" },
            sideOffset: { type: Number, default: 4 },
            alignOffset: { type: Number, default: undefined },
            collisionPadding: { type: Number, default: undefined },
            anchor: {
                type: Object as PropType<Element | null>,
                default: undefined,
            },
        },
        slots: anySlots,
        setup(props, { attrs, slots }) {
            return () =>
                h(N.Portal, null, {
                    default: () => [
                        h(
                            N.Positioner,
                            {
                                ...POSITIONER_DEFAULTS,
                                class: "z-50 outline-none",
                                side: props.side,
                                align: props.align,
                                sideOffset: props.sideOffset,
                                alignOffset: props.alignOffset,
                                ...(props.collisionPadding === undefined
                                    ? {}
                                    : {
                                          collisionPadding:
                                              props.collisionPadding,
                                      }),
                                anchor: props.anchor,
                            },
                            {
                                default: () => [
                                    h(
                                        N.Popup,
                                        {
                                            "data-slot": `${slot}-content`,
                                            ...attrs,
                                            class: cn(
                                                popup.content(),
                                                "w-auto p-3",
                                                props.class,
                                            ),
                                        },
                                        slots,
                                    ),
                                ],
                            },
                        ),
                    ],
                });
        },
    });

    return { Trigger, Content };
}

const parts = createPickerParts(DatePickerPrimitive, "date-picker");

/**
 * A date in the calendar's locale (`Intl`, medium style): the picker's
 * `locale`, else the document's `lang` once mounted (`en-US` before). Written
 * in UTC, so years 0–99 stay themselves. With a `calendar` system, compose
 * the trigger yourself.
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
 * The common date picker: the trigger shows the value (or `placeholder`),
 * the popup a bound Calendar. Every other attribute (`v-model:value`,
 * `min`, `name`, …) goes to the Root; `class` goes to the trigger, and so do
 * its `id` and its name (`aria-labelledby`, `aria-label`).
 */
const DatePickerTemplateSimple = defineComponent({
    name: "DatePickerTemplateSimple",
    inheritAttrs: false,
    props: {
        ...classProp,
        value: {
            type: Object as PropType<PlainDate | null>,
            default: undefined,
        },
        defaultValue: {
            type: Object as PropType<PlainDate | null>,
            default: undefined,
        },
        locale: { type: String, default: undefined },
        visibleMonths: { type: Number, default: undefined },
        placeholder: { type: String, default: "Pick a date" },
        id: { type: String, default: undefined },
        ariaLabel: { type: String, default: undefined },
        ariaLabelledby: { type: String, default: undefined },
    },
    setup(props, { attrs }) {
        const own = ref<PlainDate | null>(props.defaultValue ?? null);
        const lang = ref<string | undefined>(undefined);
        onMounted(() => {
            lang.value = document.documentElement.lang || undefined;
        });
        return () => {
            const shown = props.value !== undefined ? props.value : own.value;
            return h(
                DatePickerPrimitive.Root,
                mergeProps(attrs, {
                    value: props.value,
                    defaultValue: props.defaultValue,
                    locale: props.locale,
                    visibleMonths: props.visibleMonths,
                    "onUpdate:value": (value: PlainDate | null) => {
                        own.value = value;
                    },
                }),
                {
                    default: () => [
                        h(
                            parts.Trigger,
                            {
                                id: props.id,
                                class: props.class,
                                "aria-label": props.ariaLabel,
                                "aria-labelledby": props.ariaLabelledby,
                            },
                            {
                                default: () => [
                                    shown
                                        ? formatDate(
                                              shown,
                                              props.locale ??
                                                  lang.value ??
                                                  "en-US",
                                          )
                                        : h(
                                              "span",
                                              {
                                                  class: foundation.secondary(),
                                              },
                                              props.placeholder,
                                          ),
                                ],
                            },
                        ),
                        h(
                            parts.Content,
                            { "aria-label": "Choose date" },
                            {
                                default: () => [
                                    h(Calendar.Template.Simple, {
                                        visibleMonths: props.visibleMonths,
                                    }),
                                ],
                            },
                        ),
                    ],
                },
            );
        };
    },
});

export const DatePicker = {
    Root: DatePickerPrimitive.Root,
    Trigger: parts.Trigger,
    Content: parts.Content,
    Template: { Simple: DatePickerTemplateSimple },
};

// What the other pickers build on, in one export.
export const pickerParts = { create: createPickerParts, triggerClass };
