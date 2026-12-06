"use client";

import type { GanttTask } from "@fragiola/gantt-react";
import { Trash2Icon, XIcon } from "lucide-react";
import { type FormEvent, type RefObject, useId, useRef, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Input } from "#/atoms/fields";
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
import { Avatar } from "#/ui/avatar";
import { Combobox } from "#/ui/combobox";
import { DatePicker } from "#/ui/date-picker";
import { DateRangePicker } from "#/ui/date-range-picker";
import { Drawer } from "#/ui/drawer";
import { Field } from "#/ui/field";
import { Form } from "#/ui/form";
import { RangeCalendar } from "#/ui/range-calendar";
import { Select } from "#/ui/select";
import { Slider } from "#/ui/slider";

type Side = "left" | "right";

// The inline end, as Drawer's physical side: the right in a left-to-right
// page, the left in a right-to-left one.
const inlineEnd = (element: Element | null): Side =>
    element && getComputedStyle(element).direction === "rtl" ? "left" : "right";

const LONG = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
});

const formatDate = ({ year, month, day }: PlainDate) =>
    LONG.format(new Date(year, month - 1, day));

const PHASE_ITEMS = Object.fromEntries(
    PHASES.map((phase) => [phase.id, phase.name]),
);

/** A link into the task: the task it waits for. */
export type Predecessor = { linkId: string; name: string };

// The task's details, in a drawer from the inline end: its name, its owner
// (a Combobox of the people, each with their avatar), its dates (a range
// for a task, one day for a milestone; a phase's follow its tasks), its
// progress (a Slider) and the tasks it waits for, each removable. A new
// task also picks its phase. Checked on save (a message under the field,
// the focus on it); `onSave` applies the draft to the chart and closes the
// drawer, `onDelete` asks to delete the task. Opened from code: selecting a
// task opens it with that task, "Add task" with `task` null.
export function TaskDrawer({
    open,
    task,
    predecessors,
    start,
    onOpenChange,
    onSave,
    onDelete,
    anchor,
}: {
    open: boolean;
    /** the task edited; `null` adds one */
    task: GanttTask | null;
    predecessors: readonly Predecessor[];
    /** a new task's draft, filled in */
    start: TaskDraft;
    onOpenChange: (open: boolean) => void;
    onSave: (draft: TaskDraft) => void;
    onDelete: () => void;
    /** an element of the block, to read the reading direction from */
    anchor: RefObject<HTMLElement | null>;
}) {
    const [draft, setDraft] = useState<TaskDraft>(start);
    const [errors, setErrors] = useState<
        Partial<Record<"name" | "range", string>>
    >({});
    const [side, setSide] = useState<Side>("right");
    const nameInput = useRef<HTMLInputElement>(null);
    const id = useId();
    // Opening (a task, or none) starts a new draft and reads the reading
    // direction, while rendering: the popup mounts on the right side from
    // its first frame.
    const [shown, setShown] = useState({ task, open });
    if (shown.task?.id !== task?.id || shown.open !== open) {
        setShown({ task, open });
        if (open) {
            setSide(inlineEnd(anchor.current));
            setDraft(start);
            setErrors({});
        }
    }

    const kind = task?.type ?? "task";
    const change = (patch: Partial<TaskDraft>) => {
        setDraft((current) => ({ ...current, ...patch }));
        setErrors((current) => {
            const next = { ...current };
            if ("name" in patch) delete next.name;
            if ("range" in patch) delete next.range;
            return next;
        });
    };

    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const found = validateTask(draft, kind === "milestone");
        setErrors(found);
        if (found.name) {
            nameInput.current?.focus();
            return;
        }
        if (found.range) {
            event.currentTarget
                .querySelector<HTMLElement>("[data-field=dates] button")
                ?.focus();
            return;
        }
        onSave({ ...draft, name: draft.name.trim() });
    }

    const owner = personOf(draft.assignee ?? undefined) ?? null;
    const kept = predecessors.filter((link) =>
        draft.links.includes(link.linkId),
    );
    const title = task ? dataOf(task).name : "New task";

    return (
        <Drawer.Root
            swipeDirection={side}
            open={open}
            onOpenChange={onOpenChange}
        >
            <Drawer.Portal>
                <Drawer.Backdrop />
                <Drawer.Viewport side={side}>
                    <Drawer.Popup side={side}>
                        <Drawer.Content>
                            <Form
                                noValidate
                                className="contents"
                                onSubmit={save}
                            >
                                <Drawer.Header>
                                    <Drawer.Title>
                                        {task ? "Task details" : "Add task"}
                                    </Drawer.Title>
                                    <Drawer.Description>
                                        {task
                                            ? kind === "summary"
                                                ? `${title}: a phase, its dates follow its tasks.`
                                                : `${title}: its owner, dates, progress and the tasks it waits for.`
                                            : "A task in one of the phases, starting today."}
                                    </Drawer.Description>
                                </Drawer.Header>
                                <Drawer.Body className="flex flex-col gap-5">
                                    <Field.Root invalid={Boolean(errors.name)}>
                                        <Field.Label>Name</Field.Label>
                                        <Field.Row>
                                            <Field.Body>
                                                <Input
                                                    ref={nameInput}
                                                    name="name"
                                                    autoComplete="off"
                                                    value={draft.name}
                                                    onChange={(event) =>
                                                        change({
                                                            name: event.target
                                                                .value,
                                                        })
                                                    }
                                                />
                                            </Field.Body>
                                        </Field.Row>
                                        {errors.name && (
                                            <Field.Error match>
                                                {errors.name}
                                            </Field.Error>
                                        )}
                                    </Field.Root>
                                    {!task && (
                                        <Field.Root>
                                            <Field.Label>Phase</Field.Label>
                                            <Select.Root
                                                items={PHASE_ITEMS}
                                                value={draft.phase}
                                                onValueChange={(phase) =>
                                                    change({
                                                        phase: phase as PhaseId,
                                                    })
                                                }
                                            >
                                                <Select.Trigger>
                                                    <Select.Value />
                                                </Select.Trigger>
                                                <Select.Content>
                                                    {PHASES.map((phase) => (
                                                        <Select.Item
                                                            key={phase.id}
                                                            value={phase.id}
                                                        >
                                                            {phase.name}
                                                        </Select.Item>
                                                    ))}
                                                </Select.Content>
                                            </Select.Root>
                                        </Field.Root>
                                    )}
                                    {kind !== "summary" && (
                                        <Field.Root>
                                            <Field.Label>Owner</Field.Label>
                                            <Combobox.Root
                                                items={PEOPLE}
                                                value={owner}
                                                onValueChange={(
                                                    person: Person | null,
                                                ) =>
                                                    change({
                                                        assignee:
                                                            person?.value ??
                                                            null,
                                                    })
                                                }
                                            >
                                                <Combobox.InputGroup>
                                                    {owner && (
                                                        <Avatar.Root
                                                            aria-hidden="true"
                                                            className="size-5"
                                                        >
                                                            <Avatar.Fallback className="text-xs">
                                                                {owner.initials}
                                                            </Avatar.Fallback>
                                                        </Avatar.Root>
                                                    )}
                                                    <Combobox.Input placeholder="Search people…" />
                                                    <Combobox.Clear aria-label="Clear the owner" />
                                                    <Combobox.Trigger aria-label="Show people" />
                                                </Combobox.InputGroup>
                                                <Combobox.Content>
                                                    <Combobox.List>
                                                        {(person: Person) => (
                                                            <Combobox.Item
                                                                key={
                                                                    person.value
                                                                }
                                                                value={person}
                                                            >
                                                                <Avatar.Root
                                                                    aria-hidden="true"
                                                                    className="size-6"
                                                                >
                                                                    <Avatar.Fallback className="text-xs">
                                                                        {
                                                                            person.initials
                                                                        }
                                                                    </Avatar.Fallback>
                                                                </Avatar.Root>
                                                                {person.label}
                                                            </Combobox.Item>
                                                        )}
                                                    </Combobox.List>
                                                    <Combobox.Empty>
                                                        No one by that name.
                                                    </Combobox.Empty>
                                                </Combobox.Content>
                                            </Combobox.Root>
                                        </Field.Root>
                                    )}
                                    {kind === "task" && (
                                        <Field.Root
                                            data-field="dates"
                                            invalid={Boolean(errors.range)}
                                        >
                                            <Field.Label
                                                id={`${id}-dates-label`}
                                            >
                                                Dates
                                            </Field.Label>
                                            <DateRangePicker.Root
                                                value={draft.range}
                                                onValueChange={(range) =>
                                                    change({ range })
                                                }
                                            >
                                                <DateRangePicker.Trigger
                                                    id={`${id}-dates-trigger`}
                                                    aria-labelledby={`${id}-dates-label ${id}-dates-trigger`}
                                                >
                                                    {draft.range ? (
                                                        `${formatDate(draft.range.start)} – ${formatDate(draft.range.end)}`
                                                    ) : (
                                                        <span className="text-palette-accent/85">
                                                            Pick the dates
                                                        </span>
                                                    )}
                                                </DateRangePicker.Trigger>
                                                <DateRangePicker.Content aria-label="Choose the dates">
                                                    <RangeCalendar.Template.Simple />
                                                </DateRangePicker.Content>
                                            </DateRangePicker.Root>
                                            {errors.range && (
                                                <Field.Error match>
                                                    {errors.range}
                                                </Field.Error>
                                            )}
                                        </Field.Root>
                                    )}
                                    {kind === "milestone" && (
                                        <Field.Root data-field="dates">
                                            <Field.Label
                                                id={`${id}-date-label`}
                                            >
                                                Date
                                            </Field.Label>
                                            <DatePicker.Template.Simple
                                                id={`${id}-date-trigger`}
                                                aria-labelledby={`${id}-date-label ${id}-date-trigger`}
                                                value={
                                                    draft.range?.start ?? null
                                                }
                                                onValueChange={(date) =>
                                                    date &&
                                                    change({
                                                        range: {
                                                            start: date,
                                                            end: date,
                                                        },
                                                    })
                                                }
                                            />
                                        </Field.Root>
                                    )}
                                    {kind === "task" && (
                                        <Slider.Root
                                            value={draft.progress}
                                            min={0}
                                            max={100}
                                            step={5}
                                            format={{
                                                style: "unit",
                                                unit: "percent",
                                            }}
                                            onValueChange={(value) =>
                                                change({
                                                    progress: Array.isArray(
                                                        value,
                                                    )
                                                        ? (value[0] ?? 0)
                                                        : value,
                                                })
                                            }
                                            className="flex flex-col gap-2"
                                        >
                                            <div className="flex items-center justify-between">
                                                <Slider.Label>
                                                    Progress
                                                </Slider.Label>
                                                <Slider.Value />
                                            </div>
                                            <Slider.Control>
                                                <Slider.Track>
                                                    <Slider.Indicator />
                                                    <Slider.Thumb aria-label="Progress" />
                                                </Slider.Track>
                                            </Slider.Control>
                                        </Slider.Root>
                                    )}
                                    {task && kind !== "summary" && (
                                        <section
                                            aria-labelledby={`${id}-links-label`}
                                            className="flex flex-col gap-2"
                                        >
                                            <h3
                                                id={`${id}-links-label`}
                                                className="text-sm font-medium text-palette-accent"
                                            >
                                                Waits for
                                            </h3>
                                            {kept.length === 0 ? (
                                                <p className="text-sm text-palette-accent/85">
                                                    Nothing: draw a link from
                                                    another bar's end to this
                                                    one.
                                                </p>
                                            ) : (
                                                <ul
                                                    className={foundation.panel(
                                                        {
                                                            class: "flex flex-col divide-y divide-palette-line",
                                                        },
                                                    )}
                                                >
                                                    {kept.map((link) => (
                                                        <li
                                                            key={link.linkId}
                                                            className="flex items-center gap-2 py-1 ps-3 pe-1 text-sm"
                                                        >
                                                            <span className="min-w-0 flex-1 truncate">
                                                                {link.name}
                                                            </span>
                                                            <Clickable.Button
                                                                variant="icon"
                                                                size="sm"
                                                                shape="square"
                                                                aria-label={`Remove the link from ${link.name}`}
                                                                onClick={() =>
                                                                    change({
                                                                        links: draft.links.filter(
                                                                            (
                                                                                id,
                                                                            ) =>
                                                                                id !==
                                                                                link.linkId,
                                                                        ),
                                                                    })
                                                                }
                                                            >
                                                                <XIcon aria-hidden="true" />
                                                            </Clickable.Button>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </section>
                                    )}
                                    {task && kind !== "summary" && (
                                        <Clickable.Button
                                            variant="outline"
                                            className="palette-danger self-start"
                                            onClick={onDelete}
                                        >
                                            <Trash2Icon aria-hidden="true" />
                                            Delete task
                                        </Clickable.Button>
                                    )}
                                </Drawer.Body>
                                <Drawer.Footer>
                                    <Drawer.Close
                                        render={
                                            <Clickable.Button variant="outline" />
                                        }
                                    >
                                        Cancel
                                    </Drawer.Close>
                                    <Clickable.Button
                                        type="submit"
                                        className="palette-neutral"
                                    >
                                        {task ? "Save changes" : "Add task"}
                                    </Clickable.Button>
                                </Drawer.Footer>
                            </Form>
                        </Drawer.Content>
                    </Drawer.Popup>
                </Drawer.Viewport>
            </Drawer.Portal>
        </Drawer.Root>
    );
}
