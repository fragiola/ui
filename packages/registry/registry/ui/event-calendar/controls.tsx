"use client";

import {
    Calendar as CalendarPrimitive,
    type NextProps,
    type PreviousProps,
    type TodayProps,
    useCalendar,
    useCalendarTitle,
    useCalendarView,
    type ViewButtonProps,
    type ViewType,
} from "@fragiola/calendar-react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import type * as React from "react";
import { Clickable } from "#/atoms/clickable";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";
import { SegmentedControl } from "#/ui/segmented-control";
import { withClass } from "./parts";

// The calendar's navigation, composed from the registry: Previous, Next and
// Today are outline Clickables rendered by the package's primitives — their
// command, and their `disabled` while the model cannot run it (outside
// `validRange`), are the package's. A ViewButton is a ghost Clickable,
// pressed (`aria-pressed`) while its view is shown. Each has an English
// name or label unless given children or an `aria-label` of the app's (the
// package writes no text). A `render` of the app's replaces the Clickable.
//
// The layer's own pieces sit beside them: the Toolbar that holds them, the
// view's Title (the package's title parts, as text) and the ViewSwitch,
// the registry's Segmented Control over the views.

const ICON_BUTTON = (
    <Clickable.Button variant="outline" shape="square" size="sm" />
);

// Goes to the previous range (a month back in a month view, a week in a
// week view). "Previous" unless named.
function Previous({ render, children, ...props }: PreviousProps) {
    return (
        <CalendarPrimitive.Previous
            aria-label="Previous"
            render={render ?? ICON_BUTTON}
            {...props}
        >
            {children ?? (
                <ChevronLeftIcon aria-hidden className={schedule.chevron()} />
            )}
        </CalendarPrimitive.Previous>
    );
}

// Goes to the next range. "Next" unless named.
function Next({ render, children, ...props }: NextProps) {
    return (
        <CalendarPrimitive.Next
            aria-label="Next"
            render={render ?? ICON_BUTTON}
            {...props}
        >
            {children ?? (
                <ChevronRightIcon aria-hidden className={schedule.chevron()} />
            )}
        </CalendarPrimitive.Next>
    );
}

// Goes to the range of today. "Today" unless given children.
function Today({ render, children, ...props }: TodayProps) {
    return (
        <CalendarPrimitive.Today
            render={render ?? <Clickable.Button variant="outline" size="sm" />}
            {...props}
        >
            {children ?? "Today"}
        </CalendarPrimitive.Today>
    );
}

// Shows its view (`view`, with `days` for a `days` view): a ghost toggle,
// `current` while its view is shown. Its label is the app's.
function ViewButton({ render, className, ...props }: ViewButtonProps) {
    return (
        <CalendarPrimitive.ViewButton
            render={render ?? <Clickable.Button variant="ghost" size="sm" />}
            className={withClass(schedule.viewButton(), className)}
            {...props}
        />
    );
}

// ─── The layer's pieces ─────────────────────────────────────────────────────

// The row above the grid: a Title, then the navigation and a ViewSwitch.
function Toolbar({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="event-calendar-toolbar"
            className={cn(schedule.toolbar(), className)}
            {...props}
        />
    );
}

// The view's title (a month, a week's days) in the calendar's locale: the
// package's title parts as text, unless given children.
function Title({ className, children, ...props }: React.ComponentProps<"h2">) {
    const parts = useCalendarTitle();
    return (
        <h2
            data-slot="event-calendar-title"
            aria-live="polite"
            className={cn(schedule.title(), className)}
            {...props}
        >
            {children ?? parts.map((part) => part.value).join("")}
        </h2>
    );
}

/** A view the ViewSwitch offers: its type (and a `days` view's count) and its label. */
type ViewOption = {
    view: ViewType;
    /** a `days` view's number of days */
    days?: number | undefined;
    label: React.ReactNode;
};

const DEFAULT_VIEWS: readonly ViewOption[] = [
    { view: "month", label: "Month" },
    { view: "week", label: "Week" },
    { view: "day", label: "Day" },
    { view: "list", label: "List" },
];

// A view option's key: its type, and a `days` view's count.
function keyOf(option: { view: ViewType; days?: number | undefined }) {
    return option.view === "days" ? `days-${option.days ?? 0}` : option.view;
}

// The views, as the registry's Segmented Control: a radio group whose
// checked segment is the view shown, and whose change runs `view.set`.
// Month, Week, Day and List unless given `views`. "View" unless named.
function ViewSwitch({
    views = DEFAULT_VIEWS,
    ...props
}: Omit<
    React.ComponentProps<typeof SegmentedControl.Root>,
    "value" | "defaultValue" | "onValueChange" | "children"
> & {
    /** the views offered, in order (default Month, Week, Day, List) */
    views?: readonly ViewOption[] | undefined;
}) {
    const { model } = useCalendar();
    const shown = useCalendarView();
    return (
        <SegmentedControl.Root
            aria-label="View"
            {...props}
            value={keyOf({ view: shown.type, days: shown.days })}
            onValueChange={(value) => {
                const option = views.find((one) => keyOf(one) === value);
                if (!option) return;
                model.run("view.set", {
                    type: option.view,
                    ...(option.days === undefined ? {} : { days: option.days }),
                });
            }}
        >
            {views.map((option) => (
                <SegmentedControl.Item
                    key={keyOf(option)}
                    value={keyOf(option)}
                >
                    {option.label}
                </SegmentedControl.Item>
            ))}
        </SegmentedControl.Root>
    );
}

export {
    Next,
    Previous,
    Title,
    Today,
    Toolbar,
    ViewButton,
    type ViewOption,
    ViewSwitch,
};
