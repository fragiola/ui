import {
    Component,
    computed,
    input,
    linkedSignal,
    output,
} from "@angular/core";
import type { GanttTask } from "@fragiola/gantt-angular";
import { LucideTrash2, LucideX } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { ATOMS_FIELDS } from "#/atoms/fields";
import {
    dataOf,
    PEOPLE,
    type Person,
    PHASES,
    type PhaseId,
    type PlainDate,
    personOf,
    type TaskDraft,
    validateTask,
} from "#/blocks/project-01/data";
import { foundation } from "#/families/foundation";
import { AVATAR } from "#/ui/avatar";
import { COMBOBOX } from "#/ui/combobox";
import { DATE_PICKER } from "#/ui/date-picker";
import { DATE_RANGE_PICKER } from "#/ui/date-range-picker";
import { DRAWER } from "#/ui/drawer";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { RANGE_CALENDAR } from "#/ui/range-calendar";
import { SELECT } from "#/ui/select";
import { SLIDER } from "#/ui/slider";

type Side = "left" | "right";
type Errors = Partial<Record<"name" | "range", string>>;
type DateRange = { start: PlainDate; end: PlainDate };

// The inline end, as Drawer's physical side: the right in a left-to-right
// page, the left in a right-to-left one.
const inlineEnd = (element: Element | null | undefined): Side =>
    element && getComputedStyle(element).direction === "rtl" ? "left" : "right";

const LONG = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
});

const formatDate = ({ year, month, day }: PlainDate) =>
    LONG.format(new Date(year, month - 1, day));

// Fragiola Primitives' Select takes its items as a list (React's takes a map).
const PHASE_ITEMS = PHASES.map((phase) => ({
    value: phase.id,
    label: phase.name,
}));

const PROGRESS_FORMAT: Intl.NumberFormatOptions = {
    style: "unit",
    unit: "percent",
};

/** A link into the task: the task it waits for. */
export type Predecessor = { linkId: string; name: string };

/** React's useId: the ids of the labels and the triggers, per drawer. */
let ids = 0;

// The task's details, in a drawer from the inline end: its name, its owner
// (a Combobox of the people, each with their avatar), its dates (a range
// for a task, one day for a milestone; a phase's follow its tasks), its
// progress (a Slider) and the tasks it waits for, each removable. A new
// task also picks its phase. Checked on save (a message under the field,
// the focus on it); `(save)` applies the draft to the chart and closes the
// drawer, `(delete)` asks to delete the task. Opened from code: selecting a
// task opens it with that task, "Add task" with `task` null. A component
// that renders the drawer (`contents`).
@Component({
    selector: "[fuiTaskDrawer]",
    imports: [
        LucideTrash2,
        LucideX,
        CLICKABLE,
        ATOMS_FIELDS,
        AVATAR,
        COMBOBOX,
        DATE_PICKER,
        DATE_RANGE_PICKER,
        DRAWER,
        FIELD,
        Form,
        RANGE_CALENDAR,
        SELECT,
        SLIDER,
    ],
    host: { class: "contents" },
    template: `
        <ng-container fuiDrawerRoot [swipeDirection]="side()" [open]="open()" (openChange)="openChange.emit($event)">
            <ng-template fuiDrawerPortal>
                <div fuiDrawerBackdrop></div>
                <div fuiDrawerViewport [side]="side()">
                    <div fuiDrawerPopup [side]="side()">
                        <div fuiDrawerContent>
                            <form fuiForm novalidate [class]="bare" (submit)="submit($event)">
                                <div fuiDrawerHeader>
                                    <h2 fuiDrawerTitle>{{ task() ? "Task details" : "Add task" }}</h2>
                                    <p fuiDrawerDescription>{{ description() }}</p>
                                </div>
                                <div fuiDrawerBody [class]="stack">
                                    <div fuiFieldRoot [invalid]="!!errors().name">
                                        <label fuiFieldLabel>Name</label>
                                        <div fuiFieldRow>
                                            <div fuiFieldBody>
                                                <input fuiInput name="name" autocomplete="off" [value]="draft().name" (valueChange)="change({ name: $event })" />
                                            </div>
                                        </div>
                                        @if (errors().name; as error) {
                                            <span *fuiFieldError="true">{{ error }}</span>
                                        }
                                    </div>
                                    @if (!task()) {
                                        <div fuiFieldRoot>
                                            <label fuiFieldLabel [id]="id + '-phase-label'">Phase</label>
                                            <ng-container
                                                fuiSelectRoot
                                                [items]="phaseItems"
                                                [value]="draft().phase"
                                                (valueChange)="changePhase($event)"
                                            >
                                                <button fuiSelectTrigger [attr.aria-labelledby]="id + '-phase-label'">
                                                    <span fuiSelectValue></span>
                                                </button>
                                                <ng-template fuiSelectContent>
                                                    @for (phase of phases; track phase.id) {
                                                        <div fuiSelectItem [value]="phase.id">{{ phase.name }}</div>
                                                    }
                                                </ng-template>
                                            </ng-container>
                                        </div>
                                    }
                                    @if (kind() !== "summary") {
                                        <div fuiFieldRoot>
                                            <label fuiFieldLabel>Owner</label>
                                            <ng-container
                                                fuiComboboxRoot
                                                [items]="people"
                                                [value]="owner()"
                                                (valueChange)="changeOwner($event)"
                                            >
                                                <div fuiComboboxInputGroup>
                                                    @if (owner(); as owner) {
                                                        <span fuiAvatarRoot aria-hidden="true" [class]="ownerAvatar">
                                                            <span fuiAvatarFallback [class]="initials">{{ owner.initials }}</span>
                                                        </span>
                                                    }
                                                    <input fuiComboboxInput placeholder="Search people…" />
                                                    <span fuiComboboxClear aria-label="Clear the owner"></span>
                                                    <button fuiComboboxTrigger aria-label="Show people"></button>
                                                </div>
                                                <ng-template fuiComboboxContent>
                                                    <div fuiComboboxList #list="fuiComboboxList">
                                                        @for (person of asPeople(list.entries()); track person.value) {
                                                            <div fuiComboboxItem [value]="person">
                                                                <span fuiAvatarRoot aria-hidden="true" [class]="personAvatar">
                                                                    <span fuiAvatarFallback [class]="initials">{{ person.initials }}</span>
                                                                </span>
                                                                {{ person.label }}
                                                            </div>
                                                        }
                                                    </div>
                                                    <div fuiComboboxEmpty>No one by that name.</div>
                                                </ng-template>
                                            </ng-container>
                                        </div>
                                    }
                                    @if (kind() === "task") {
                                        <div fuiFieldRoot data-field="dates" [invalid]="!!errors().range">
                                            <label fuiFieldLabel [id]="id + '-dates-label'">Dates</label>
                                            <ng-container fuiDateRangePickerRoot [value]="draft().range" (valueChange)="changeRange($event)">
                                                <button
                                                    fuiDateRangePickerTrigger
                                                    [id]="id + '-dates-trigger'"
                                                    [attr.aria-labelledby]="id + '-dates-label ' + id + '-dates-trigger'"
                                                >
                                                    @if (draft().range; as range) {
                                                        {{ formatDate(range.start) + " – " + formatDate(range.end) }}
                                                    } @else {
                                                        <span [class]="secondaryText">Pick the dates</span>
                                                    }
                                                </button>
                                                <ng-template fuiDateRangePickerContent aria-label="Choose the dates">
                                                    <div fuiRangeCalendarTemplateSimple></div>
                                                </ng-template>
                                            </ng-container>
                                            @if (errors().range; as error) {
                                                <span *fuiFieldError="true">{{ error }}</span>
                                            }
                                        </div>
                                    }
                                    @if (kind() === "milestone") {
                                        <div fuiFieldRoot data-field="dates">
                                            <label fuiFieldLabel [id]="id + '-date-label'">Date</label>
                                            <div
                                                fuiDatePickerTemplateSimple
                                                [id]="id + '-date-trigger'"
                                                [aria-labelledby]="id + '-date-label ' + id + '-date-trigger'"
                                                [value]="draft().range?.start ?? null"
                                                (valueChange)="changeDate($event)"
                                            ></div>
                                        </div>
                                    }
                                    @if (kind() === "task") {
                                        <div
                                            fuiSliderRoot
                                            [value]="draft().progress"
                                            [min]="0"
                                            [max]="100"
                                            [step]="5"
                                            [format]="progressFormat"
                                            [class]="slider"
                                            (valueChange)="changeProgress($event)"
                                        >
                                            <div [class]="sliderHead">
                                                <label fuiSliderLabel>Progress</label>
                                                <output fuiSliderValue></output>
                                            </div>
                                            <div fuiSliderControl>
                                                <div fuiSliderTrack>
                                                    <div fuiSliderIndicator></div>
                                                    <div fuiSliderThumb aria-label="Progress"></div>
                                                </div>
                                            </div>
                                        </div>
                                    }
                                    @if (task() && kind() !== "summary") {
                                        <section [attr.aria-labelledby]="id + '-links-label'" [class]="links">
                                            <h3 [id]="id + '-links-label'" [class]="linksHeading">Waits for</h3>
                                            @if (kept().length === 0) {
                                                <p [class]="empty">Nothing: draw a link from another bar's end to this one.</p>
                                            } @else {
                                                <ul [class]="linkList">
                                                    @for (link of kept(); track link.linkId) {
                                                        <li [class]="linkItem">
                                                            <span [class]="linkName">{{ link.name }}</span>
                                                            <button
                                                                fuiClickableButton
                                                                variant="icon"
                                                                size="sm"
                                                                shape="square"
                                                                [attr.aria-label]="'Remove the link from ' + link.name"
                                                                (click)="removeLink(link.linkId)"
                                                            >
                                                                <svg lucideX aria-hidden="true"></svg>
                                                            </button>
                                                        </li>
                                                    }
                                                </ul>
                                            }
                                        </section>
                                        <button fuiClickableButton variant="outline" [class]="deleteClass" (click)="delete.emit()">
                                            <svg lucideTrash2 aria-hidden="true"></svg>
                                            Delete task
                                        </button>
                                    }
                                </div>
                                <div fuiDrawerFooter>
                                    <button fuiDrawerClose variant="outline" size="md">Cancel</button>
                                    <button fuiClickableButton type="submit" [class]="primary">{{ task() ? "Save changes" : "Add task" }}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </ng-template>
        </ng-container>
    `,
})
export class TaskDrawer {
    readonly open = input.required<boolean>();
    /** the task edited; `null` adds one */
    readonly task = input.required<GanttTask | null>();
    readonly predecessors = input.required<readonly Predecessor[]>();
    /** a new task's draft, filled in */
    readonly start = input.required<TaskDraft>();
    /** an element of the block, to read the reading direction from */
    readonly anchor = input<HTMLElement | undefined>(undefined);
    readonly openChange = output<boolean>();
    readonly save = output<TaskDraft>();
    readonly delete = output<void>();

    protected readonly id = `project-01-task-${ids++}`;
    protected readonly bare = "contents";
    protected readonly stack = "flex flex-col gap-5";
    protected readonly primary = "palette-neutral";
    protected readonly secondaryText = "text-palette-accent/85";
    protected readonly empty = "text-sm text-palette-accent/85";
    protected readonly ownerAvatar = "size-5";
    protected readonly personAvatar = "size-6";
    protected readonly initials = "text-xs";
    protected readonly slider = "flex flex-col gap-2";
    protected readonly sliderHead = "flex items-center justify-between";
    protected readonly links = "flex flex-col gap-2";
    protected readonly linksHeading = "text-sm font-medium text-palette-accent";
    protected readonly linkList = foundation.panel({
        class: "flex flex-col divide-y divide-palette-line",
    });
    protected readonly linkItem =
        "flex items-center gap-2 py-1 ps-3 pe-1 text-sm";
    protected readonly linkName = "min-w-0 flex-1 truncate";
    protected readonly deleteClass = "palette-danger self-start";
    protected readonly phases = PHASES;
    protected readonly phaseItems = PHASE_ITEMS;
    protected readonly people = PEOPLE;
    protected readonly progressFormat = PROGRESS_FORMAT;
    protected readonly formatDate = formatDate;

    // Opening (a task, or none) starts a new draft and reads the reading
    // direction, before the drawer renders: the popup mounts on the right
    // side from its first frame. Closing keeps them, while the drawer
    // leaves.
    private readonly opening = computed(
        () => ({ taskId: this.task()?.id, open: this.open() }),
        { equal: (a, b) => a.taskId === b.taskId && a.open === b.open },
    );
    protected readonly side = linkedSignal<{ open: boolean }, Side>({
        source: this.opening,
        computation: ({ open }, previous) =>
            open ? inlineEnd(this.anchor()) : (previous?.value ?? "right"),
    });
    protected readonly draft = linkedSignal<{ open: boolean }, TaskDraft>({
        source: this.opening,
        computation: ({ open }, previous) =>
            open || !previous ? this.start() : previous.value,
    });
    protected readonly errors = linkedSignal<{ open: boolean }, Errors>({
        source: this.opening,
        computation: ({ open }, previous) =>
            open || !previous ? {} : previous.value,
    });

    protected readonly kind = computed(() => this.task()?.type ?? "task");
    protected readonly owner = computed(
        () => personOf(this.draft().assignee ?? undefined) ?? null,
    );
    protected readonly kept = computed(() => {
        const links = this.draft().links;
        return this.predecessors().filter((link) =>
            links.includes(link.linkId),
        );
    });
    protected readonly description = computed(() => {
        const task = this.task();
        if (!task) return "A task in one of the phases, starting today.";
        const title = dataOf(task).name;
        return this.kind() === "summary"
            ? `${title}: a phase, its dates follow its tasks.`
            : `${title}: its owner, dates, progress and the tasks it waits for.`;
    });

    protected change(patch: Partial<TaskDraft>): void {
        this.draft.update((current) => ({ ...current, ...patch }));
        this.errors.update((current) => {
            const next = { ...current };
            if ("name" in patch) delete next.name;
            if ("range" in patch) delete next.range;
            return next;
        });
    }

    protected changePhase(phase: unknown): void {
        this.change({ phase: phase as PhaseId });
    }

    protected changeOwner(person: unknown): void {
        this.change({ assignee: (person as Person | null)?.value ?? null });
    }

    protected changeRange(range: unknown): void {
        this.change({ range: range as DateRange | null });
    }

    protected changeDate(date: unknown): void {
        if (date)
            this.change({
                range: { start: date as PlainDate, end: date as PlainDate },
            });
    }

    protected changeProgress(value: number | readonly number[]): void {
        this.change({
            progress: Array.isArray(value)
                ? (value[0] ?? 0)
                : (value as number),
        });
    }

    protected removeLink(linkId: string): void {
        this.change({
            links: this.draft().links.filter((id) => id !== linkId),
        });
    }

    // The List's matches are the Root's `items`: the people.
    protected asPeople(entries: readonly unknown[]): readonly Person[] {
        return entries as readonly Person[];
    }

    protected submit(event: Event): void {
        event.preventDefault();
        const form = event.currentTarget as HTMLFormElement;
        const draft = this.draft();
        const found = validateTask(draft, this.kind() === "milestone");
        this.errors.set(found);
        if (found.name) {
            form.querySelector<HTMLInputElement>('[name="name"]')?.focus();
            return;
        }
        if (found.range) {
            form.querySelector<HTMLElement>(
                "[data-field=dates] button",
            )?.focus();
            return;
        }
        this.save.emit({ ...draft, name: draft.name.trim() });
    }
}
