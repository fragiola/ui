import { Component, computed, input } from "@angular/core";
import type { SortEndEvent, SortEvent } from "@fragiola/dnd-angular/sortable";
import { LucideCalendar } from "@lucide/angular";
import { Badge } from "#/atoms/badge";
import { CardMenu } from "#/blocks/project-02/components/card-menu";
import {
    type Card,
    COLUMN_IDS,
    type ColumnId,
    daysFromToday,
    formatDue,
    labelPalette,
    type Person,
    personOf,
} from "#/blocks/project-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { AVATAR } from "#/ui/avatar";
import { DND } from "#/ui/dnd";
import { TOOLTIP } from "#/ui/tooltip";

/** What a card's drag tells the board. */
export type SortHandlers = {
    onSortStart: (event: SortEvent<"sort-start">) => void;
    onSortOver: (event: SortEvent<"sort-over">) => void;
    onSortEnd: (event: SortEndEvent) => void;
};

/** What a card's menu and title do. */
export type CardActions = {
    onOpen: (card: Card) => void;
    onMove: (card: Card, to: ColumnId) => void;
    onDuplicate: (card: Card) => void;
    onDelete: (card: Card) => void;
};

// A card of the board: its labels, its title (a button that opens the card
// dialog), its due date and the people on it (their names in tooltips),
// and its actions menu. The whole card drags, from anywhere but its
// buttons: a press, or Space or Enter while it has the focus, then the
// arrows (slot by slot, and on into the next column). The board's columns
// scroll, so the card stays in place as a dimmed placeholder while a
// DragOverlay carries a copy above them (`[translate]="false"`).
//
// `sort` and `actions` are React's objects of handlers, handed down from
// the board (the drag's events are the Sortable's outputs, given to them).
// A component that renders the card (`contents`). A person's tooltip
// Content comes before their mark: its frame (a `contents` element) then
// sits before the mark, so the last mark is the row's last child, as React's,
// and `-space-x-1.5` leaves it alone.
@Component({
    selector: "[fuiKanbanCard]",
    imports: [Badge, CardMenu, LucideCalendar, AVATAR, DND, TOOLTIP],
    host: { class: "contents" },
    template: `
        <div
            fuiDndItem
            [fuiDndSortable]="card().id"
            [index]="index()"
            [group]="column()"
            [accepts]="columns"
            [translate]="false"
            [describedBy]="hintId()"
            (sortStart)="sort().onSortStart($event)"
            (sortOver)="sort().onSortOver($event)"
            (sortEnd)="sort().onSortEnd($event)"
            role="listitem"
            [attr.aria-label]="card().title"
            [attr.data-card]="card().id"
            [class]="item"
        >
            <div [class]="top">
                <div [class]="labels">
                    @for (label of card().labels; track label) {
                        <span fuiBadge [class]="palette(label)">{{ label }}</span>
                    }
                </div>
                <div
                    fuiCardMenu
                    [card]="card()"
                    [column]="column()"
                    (open)="actions().onOpen(card())"
                    (move)="actions().onMove(card(), $event)"
                    (duplicate)="actions().onDuplicate(card())"
                    (delete)="actions().onDelete(card())"
                ></div>
            </div>
            <button type="button" [class]="titleClass" (click)="actions().onOpen(card())">{{ card().title }}</button>
            <div [class]="foot">
                @if (card().due; as due) {
                    <span [class]="dueClass()">
                        <svg lucideCalendar aria-hidden="true" [class]="dueIcon"></svg>{{ late() ? "Overdue, " + format(due) : "Due " + format(due) }}</span>
                } @else {
                    <span [class]="noDue">No due date</span>
                }
                <div [class]="people">
                    @for (person of assignees(); track person.id) {
                        <ng-container fuiTooltipRoot>
                            <ng-template fuiTooltipContent>{{ person.name }}</ng-template>
                            <span fuiTooltipTrigger role="img" [attr.aria-label]="person.name">
                                <span fuiAvatarRoot [class]="avatar">
                                    <span fuiAvatarFallback [class]="avatarText">{{ person.initials }}</span>
                                </span>
                            </span>
                        </ng-container>
                    }
                </div>
            </div>
        </div>
    `,
})
export class KanbanCard {
    readonly card = input.required<Card>();
    readonly index = input.required<number>();
    readonly column = input.required<ColumnId>();
    /** the element that says how to drag a card */
    readonly hintId = input.required<string>();
    readonly sort = input.required<SortHandlers>();
    readonly actions = input.required<CardActions>();

    protected readonly columns = COLUMN_IDS;
    protected readonly palette = labelPalette;
    protected readonly format = formatDue;
    protected readonly item = "flex-col items-stretch gap-2 p-3";
    protected readonly top = "flex items-start gap-2";
    protected readonly labels = "flex min-w-0 flex-1 flex-wrap gap-1";
    protected readonly titleClass = cn(
        foundation.focus(),
        "rounded-sm text-start text-sm font-medium hover:underline",
    );
    protected readonly foot = "flex min-h-6 items-center justify-between gap-2";
    protected readonly dueIcon = "size-icon-xs";
    protected readonly noDue = "text-xs text-palette-accent/85";
    protected readonly people = "flex -space-x-1.5";
    protected readonly avatar = "size-6 ring-2 ring-palette-base";
    protected readonly avatarText = "text-xs";

    protected readonly late = computed(() => {
        const due = this.card().due;
        return (
            due !== null && this.column() !== "done" && daysFromToday(due) < 0
        );
    });
    private readonly soon = computed(() => {
        const due = this.card().due;
        return (
            due !== null &&
            this.column() !== "done" &&
            !this.late() &&
            daysFromToday(due) <= 1
        );
    });
    protected readonly dueClass = computed(() =>
        cn(
            "inline-flex items-center gap-1 text-xs",
            this.late() || this.soon()
                ? "palette-danger font-medium text-palette-accent"
                : "text-palette-accent/85",
        ),
    );
    protected readonly assignees = computed(() =>
        this.card()
            .assignees.map((id) => personOf(id))
            .filter((person): person is Person => person !== undefined),
    );
}
