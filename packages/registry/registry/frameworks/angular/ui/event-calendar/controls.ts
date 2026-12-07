import {
    Component,
    computed,
    Directive,
    inject,
    input,
    type Signal,
} from "@angular/core";
import {
    injectCalendar,
    injectCalendarTitle,
    injectCalendarView,
    CalendarNextDirective as NextPrimitive,
    CalendarPreviousDirective as PreviousPrimitive,
    CalendarTodayDirective as TodayPrimitive,
    CalendarViewButtonDirective as ViewButtonPrimitive,
    type ViewType,
} from "@fragiola/calendar-angular";
import { LucideChevronLeft, LucideChevronRight } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { schedule } from "#/families/schedule";
import { cn } from "#/lib/cn";
import { SEGMENTED_CONTROL } from "#/ui/segmented-control";

// The calendar's navigation, in Angular (React's:
// ui/event-calendar/controls.tsx), composed from the registry: Previous,
// Next and Today are outline Clickables on the consumer's button, composing
// the package's directives — their command, and their `disabled` while the
// model cannot run it (outside `validRange`), are the package's. A
// ViewButton is a ghost Clickable, pressed (`aria-pressed`) while its view
// is shown. Each has an English name or label unless given content or an
// `aria-label` of the app's (the package writes no text). React's `render`
// replaces the Clickable; here the button is the consumer's element, so its
// look is the part's `variant`, `size` and `shape` (as PopoverClose's).
//
// The layer's own pieces sit beside them: the Toolbar that holds them, the
// view's Title (the package's title parts, as text) and the ViewSwitch,
// the registry's Segmented Control over the views.
//
//   <div fuiEventCalendarToolbar>
//     <h2 fuiEventCalendarTitle></h2>
//     <button fuiEventCalendarToday></button>
//     <div fuiButtonGroupRoot>
//       <button fuiEventCalendarPrevious aria-label="Previous month"></button>
//       <button fuiEventCalendarNext aria-label="Next month"></button>
//     </div>
//     <div fuiEventCalendarViewSwitch [views]="views"></div>
//   </div>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

type Variant = "solid" | "ghost" | "outline" | "icon";

/** A navigation button: the Clickable's surface, disabled with the package's command. */
@Directive()
abstract class NavigationButton {
    readonly variant = input<Variant>();
    readonly size = input<"xs" | "sm" | "md">();
    readonly shape = input<"auto" | "square">();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly command: {
        state: Signal<{ disabled: boolean }>;
    };
    /** the Clickable it renders in React, unless the inputs say otherwise */
    protected readonly look: {
        variant: Variant;
        shape?: "square";
    } = { variant: "outline" };
    protected readonly member: string = "";
    protected readonly classes = computed(() =>
        cn(
            clickable({
                variant: this.variant() ?? this.look.variant,
                size: this.size() ?? "sm",
                shape: this.shape() ?? this.look.shape,
                disabled: this.command.state().disabled || undefined,
            }),
            this.member,
            this.userClass(),
        ),
    );
}

/**
 * Goes to the previous range (a month back in a month view, a week in a
 * week view). "Previous" unless named; a chevron unless given content.
 */
@Component({
    selector: "[fuiEventCalendarPrevious]",
    imports: [LucideChevronLeft],
    hostDirectives: [PreviousPrimitive],
    host: { "[attr.aria-label]": "label()", "[class]": "classes()" },
    template: `<ng-content><svg lucideChevronLeft aria-hidden="true" [class]="chevron"></svg></ng-content>`,
})
export class EventCalendarPrevious extends NavigationButton {
    protected override readonly look = {
        variant: "outline" as const,
        shape: "square" as const,
    };
    readonly label = input("Previous", { alias: "aria-label" });
    protected readonly command = inject(PreviousPrimitive);
    protected readonly chevron = schedule.chevron();
}

/** Goes to the next range. "Next" unless named; a chevron unless given content. */
@Component({
    selector: "[fuiEventCalendarNext]",
    imports: [LucideChevronRight],
    hostDirectives: [NextPrimitive],
    host: { "[attr.aria-label]": "label()", "[class]": "classes()" },
    template: `<ng-content><svg lucideChevronRight aria-hidden="true" [class]="chevron"></svg></ng-content>`,
})
export class EventCalendarNext extends NavigationButton {
    protected override readonly look = {
        variant: "outline" as const,
        shape: "square" as const,
    };
    readonly label = input("Next", { alias: "aria-label" });
    protected readonly command = inject(NextPrimitive);
    protected readonly chevron = schedule.chevron();
}

/** Goes to the range of today. "Today" unless given content. */
@Component({
    selector: "[fuiEventCalendarToday]",
    hostDirectives: [TodayPrimitive],
    host: { "[class]": "classes()" },
    template: `<ng-content>Today</ng-content>`,
})
export class EventCalendarToday extends NavigationButton {
    protected readonly command = inject(TodayPrimitive);
}

/**
 * Shows its view (`view`, with `days` for a `days` view): a ghost toggle,
 * `current` while its view is shown. Its label is the app's.
 */
@Directive({
    selector: "[fuiEventCalendarViewButton]",
    hostDirectives: [
        {
            directive: ViewButtonPrimitive,
            inputs: ["calendarViewButton: view", "days"],
        },
    ],
    host: { "[class]": "classes()" },
})
export class EventCalendarViewButton extends NavigationButton {
    protected override readonly look = { variant: "ghost" as const };
    protected readonly command = inject(ViewButtonPrimitive);
    protected override readonly member = schedule.viewButton();
}

// ─── The layer's pieces ─────────────────────────────────────────────────────

/** The row above the grid: a Title, then the navigation and a ViewSwitch. */
@Directive({
    selector: "[fuiEventCalendarToolbar]",
    host: { "data-slot": "event-calendar-toolbar", "[class]": "classes()" },
})
export class EventCalendarToolbar {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(schedule.toolbar(), this.userClass()),
    );
}

/**
 * The view's title (a month, a week's days) in the calendar's locale: the
 * package's title parts as text, unless given content.
 */
@Component({
    selector: "[fuiEventCalendarTitle]",
    host: {
        "data-slot": "event-calendar-title",
        "aria-live": "polite",
        "[class]": "classes()",
    },
    template: `<ng-content>{{ text() }}</ng-content>`,
})
export class EventCalendarTitle {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly #parts = injectCalendarTitle();
    protected readonly text = computed(() =>
        this.#parts()
            .map((part) => part.value)
            .join(""),
    );
    protected readonly classes = computed(() =>
        cn(schedule.title(), this.userClass()),
    );
}

/** A view the ViewSwitch offers: its type (and a `days` view's count) and its label. */
type ViewOption = {
    view: ViewType;
    /** a `days` view's number of days */
    days?: number | undefined;
    label: string;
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

/**
 * The views, as the registry's Segmented Control: a radio group whose
 * checked segment is the view shown, and whose change runs `view.set`.
 * Month, Week, Day and List unless given `views`. "View" unless named
 * (`aria-label`); `class` goes to the Segmented Control.
 *
 *   <div fuiEventCalendarViewSwitch [views]="[{ view: 'week', label: 'Week' }, …]"></div>
 */
@Component({
    selector: "[fuiEventCalendarViewSwitch]",
    imports: [SEGMENTED_CONTROL],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `<div fuiSegmentedControlRoot [attr.aria-label]="label()" [value]="value()" (valueChange)="change($event)" [class]="userClass()">@for (option of options(); track key(option)) {<button fuiSegmentedControlItem [value]="key(option)">{{ option.label }}</button>}</div>`,
})
export class EventCalendarViewSwitch {
    /** the views offered, in order (default Month, Week, Day, List) */
    readonly views = input<readonly ViewOption[] | undefined>(undefined);
    readonly label = input("View", { alias: "aria-label" });
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly #context = injectCalendar();
    readonly #shown = injectCalendarView();
    protected readonly key = keyOf;
    protected readonly options = computed(() => this.views() ?? DEFAULT_VIEWS);
    protected readonly value = computed(() =>
        keyOf({ view: this.#shown().type, days: this.#shown().days }),
    );

    protected change(value: unknown): void {
        const option = this.options().find((one) => keyOf(one) === value);
        if (!option) return;
        this.#context.model().run("view.set", {
            type: option.view,
            ...(option.days === undefined ? {} : { days: option.days }),
        });
    }
}

export type { ViewOption };
