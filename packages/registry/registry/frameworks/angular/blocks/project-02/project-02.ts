import {
    afterNextRender,
    Component,
    computed,
    ElementRef,
    Injector,
    inject,
    input,
    signal,
    viewChild,
} from "@angular/core";
import type { SortEndEvent, SortEvent } from "@fragiola/dnd-angular/sortable";
import { LucideCircleCheck, LucideTrash2 } from "@lucide/angular";
import { TEXT } from "#/atoms/text";
import { BoardColumn } from "#/blocks/project-02/components/board-column";
import { BoardFilters } from "#/blocks/project-02/components/board-filters";
import { CardDialog } from "#/blocks/project-02/components/card-dialog";
import type {
    CardActions,
    SortHandlers,
} from "#/blocks/project-02/components/kanban-card";
import {
    type Board,
    type Card,
    COLUMNS,
    type ColumnId,
    columnName,
    daysFromToday,
    type Filters,
    findCard,
    matches,
    moveCard,
    NO_FILTERS,
    newCard,
    newCardId,
    START,
} from "#/blocks/project-02/data";
import { cn } from "#/lib/cn";
import { DND } from "#/ui/dnd";
import { createToastManager, TOAST } from "#/ui/toast";
import { TOOLTIP } from "#/ui/tooltip";

// Project 02 — a sprint's Kanban board on DnD: four columns (Backlog, In
// progress, Review, Done), each with its count and, where the team keeps
// one, its work-in-progress limit (danger past it). Cards sort within a
// column and move across columns by pointer and keyboard (Space or Enter
// picks a card up, the arrows move it slot by slot and on into the next
// column, Space or Enter drops it, Escape puts it back), and every step is
// said in the status line. A card shows its labels, its title, its due date
// and its people; its menu moves it, duplicates it or deletes it (with an
// undo), and its title opens a dialog to edit it. A search and the people
// filter the cards, and a column's foot adds one in place. Narrower than
// 64rem (the block's own width) the columns scroll sideways inside the
// board, one column at a time on a phone.
//
// A component on the consumer's element (`<div fuiProject02>`), the
// block's root (React's SprintBoard); its one input is `class`, the palette
// channel (`palette-surface-blue`). The block's toasts are its own queue,
// given to its Provider (React's board reads it with `useToastManager`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** React's useId: the drag hint's id, per board. */
let ids = 0;

const where = (column: ColumnId, index: number, count: number) =>
    `${columnName(column)}, ${index + 1} of ${count}`;

@Component({
    selector: "[fuiProject02]",
    imports: [TEXT, TOAST, TOOLTIP, DND, BoardColumn, BoardFilters, CardDialog],
    host: { "[class]": "classes()" },
    template: `
        <ng-container fuiToastProvider [toastManager]="toasts">
            <ng-container fuiTooltipProvider>
                <header [class]="header">
                    <div [class]="intro">
                        <h1 #title fuiTextHeading tabindex="-1" [class]="titleClass">Sprint 14</h1>
                        <p [class]="secondary">{{ summary() }}</p>
                    </div>
                    <search fuiBoardFilters [filters]="filters()" (change)="filtersChange($event)"></search>
                </header>
                <p [id]="hintId" [class]="hidden">
                    Space or Enter picks a card up, the arrows move it through the columns, Space or Enter drops it,
                    Escape puts it back.
                </p>
                <div [class]="board">
                    @for (column of columns; track column.id) {
                        <section
                            fuiBoardColumn
                            [column]="column"
                            [cards]="shown(column.id)"
                            [total]="cards()[column.id].length"
                            [filtered]="filtered()"
                            [hintId]="hintId"
                            [sort]="sort"
                            [actions]="actions"
                            (add)="add(column, $event)"
                        ></section>
                    }
                </div>
                <p role="status" [class]="status">{{ message() }}</p>
                <ng-template fuiDndDragOverlay let-operation>{{ titleOf(operation.source.id) }}</ng-template>
                <div
                    fuiCardDialog
                    [open]="dialogOpen()"
                    [card]="editing()"
                    (openChange)="dialogOpen.set($event)"
                    (save)="save($event)"
                ></div>
            </ng-container>
            <div fuiToastTemplateSimple></div>
        </ng-container>
    `,
})
export class Project02 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface @container flex h-full min-h-0 w-full flex-col gap-4 bg-palette-base p-4 text-palette-contrast sm:p-6",
            this.userClass(),
        ),
    );
    protected readonly header =
        "flex flex-col gap-3 @3xl:flex-row @3xl:items-end @3xl:justify-between";
    protected readonly intro = "flex flex-col gap-1";
    protected readonly titleClass = "outline-none";
    protected readonly secondary = "text-sm text-palette-accent/85";
    protected readonly hidden = "sr-only";
    protected readonly board =
        "flex min-h-0 flex-1 snap-x snap-mandatory gap-3 overflow-x-auto @5xl:snap-none";
    protected readonly status = "min-h-5 text-sm text-palette-accent/85";
    protected readonly columns = COLUMNS;

    // Untyped: the Provider's [toastManager] takes a ToastManager<unknown>,
    // which a createToastManager<ToastData>() is not assignable to.
    protected readonly toasts = createToastManager();
    protected readonly hintId = `project-02-hint-${ids++}`;
    // Replaced, never mutated (as React's state). `cards`, not `board`:
    // the template's class field is `board`.
    protected readonly cards = signal<Board>(START);
    protected readonly filters = signal<Filters>(NO_FILTERS);
    protected readonly message = signal("");
    // The dialog: the card edited, kept while it closes.
    protected readonly editing = signal<Card | null>(null);
    protected readonly dialogOpen = signal(false);

    protected readonly filtered = computed(() => {
        const filters = this.filters();
        return filters.query.trim() !== "" || filters.people.length > 0;
    });
    protected readonly summary = computed(() => {
        const board = this.cards();
        const all = COLUMNS.flatMap((column) => board[column.id]);
        const late = COLUMNS.filter((column) => column.id !== "done")
            .flatMap((column) => board[column.id])
            .filter((card) => card.due && daysFromToday(card.due) < 0).length;
        return `Mobile app, ${all.length} cards${late > 0 ? `, ${late} overdue` : ""}.`;
    });

    private readonly injector = inject(Injector);
    private readonly root = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly title =
        viewChild.required<ElementRef<HTMLElement>>("title");

    protected shown(column: ColumnId): readonly Card[] {
        const filters = this.filters();
        return this.cards()[column].filter((card) => matches(card, filters));
    }

    protected titleOf(id: string | number): string {
        return findCard(this.cards(), String(id))?.card?.title ?? String(id);
    }

    // Once the change is drawn (Angular renders it a frame later than
    // React), and the menu that started it has closed.
    private afterRender(focus: () => void): void {
        afterNextRender(() => setTimeout(focus), { injector: this.injector });
    }

    // The focus follows a card the keyboard or a menu moved: its element is
    // a new one in its new column.
    private focusCard(id: string): void {
        this.afterRender(() =>
            this.root.nativeElement
                .querySelector<HTMLElement>(`[data-card="${id}"]`)
                ?.focus(),
        );
    }

    private notify(heading: string, description: string, undo?: Board): void {
        this.toasts.add({
            title: heading,
            description,
            data: undo
                ? {
                      icon: LucideTrash2,
                      action: {
                          label: "Undo",
                          onClick: () => {
                              this.cards.set(undo);
                              this.message.set("The card is back.");
                          },
                      },
                  }
                : { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }

    protected readonly sort: SortHandlers = {
        onSortStart: (event: SortEvent<"sort-start">) => {
            if (event.input !== "keyboard") return;
            const { group, index } = event.from;
            this.message.set(
                `${this.titleOf(event.id)} picked up: ${where(group as ColumnId, index, this.shown(group as ColumnId).length)}. The arrows move it, Space or Enter drops it, Escape puts it back.`,
            );
        },
        onSortOver: (event: SortEvent<"sort-over">) => {
            if (event.input !== "keyboard") return;
            const column = event.to.group as ColumnId;
            const count =
                this.shown(column).length +
                (column === event.from.group ? 0 : 1);
            this.message.set(
                `${this.titleOf(event.id)}: ${where(column, event.to.index, count)}.`,
            );
        },
        onSortEnd: (event: SortEndEvent) => {
            const id = String(event.id);
            const name = this.titleOf(id);
            if (event.canceled) {
                this.message.set(`${name} put back.`);
                return;
            }
            const column = event.to.group as ColumnId;
            const moved =
                event.from.group !== column ||
                event.from.index !== event.to.index;
            if (!moved) {
                this.message.set(`${name} dropped where it was.`);
                return;
            }
            const shown = this.shown(column);
            this.cards.update((now) =>
                moveCard(now, id, column, event.to.index, shown),
            );
            this.message.set(
                event.from.group === column
                    ? `${name} moved to place ${event.to.index + 1} in ${columnName(column)}.`
                    : `${name} moved to ${columnName(column)}.`,
            );
            if (event.input === "keyboard") this.focusCard(id);
        },
    };

    protected readonly actions: CardActions = {
        onOpen: (card) => {
            this.editing.set(card);
            this.dialogOpen.set(true);
        },
        onMove: (card, to) => {
            this.cards.update((now) =>
                moveCard(now, card.id, to, Infinity, []),
            );
            this.message.set(`${card.title} moved to ${columnName(to)}.`);
            this.focusCard(card.id);
        },
        onDuplicate: (card) => {
            const copy = {
                ...card,
                id: newCardId(),
                title: `${card.title} (copy)`,
            };
            this.cards.update((now) => {
                const from = findCard(now, card.id);
                if (!from) return now;
                const cards = [...now[from.column]];
                cards.splice(from.index + 1, 0, copy);
                return { ...now, [from.column]: cards };
            });
            this.message.set(`${card.title} duplicated.`);
            this.focusCard(copy.id);
        },
        onDelete: (card) => {
            const before = this.cards();
            this.cards.update((now) => {
                const from = findCard(now, card.id);
                if (!from) return now;
                return {
                    ...now,
                    [from.column]: now[from.column].filter(
                        (each) => each.id !== card.id,
                    ),
                };
            });
            this.message.set(`${card.title} deleted.`);
            this.notify(
                "Card deleted",
                `${card.title} left the board.`,
                before,
            );
            // What opened the menu is gone: the focus goes to the title.
            this.afterRender(() => this.title().nativeElement.focus());
        },
    };

    protected add(column: (typeof COLUMNS)[number], text: string): void {
        const card = newCard(text);
        this.cards.update((now) => ({
            ...now,
            [column.id]: [...now[column.id], card],
        }));
        this.message.set(`${text} added to ${column.name}.`);
    }

    protected filtersChange(next: Filters | Event): void {
        // The search's own `change` event bubbles to the filters' element,
        // whose output shares its name: only the output's value counts.
        if (next instanceof Event) return;
        this.filters.set(next);
    }

    protected save(card: Card): void {
        this.cards.update((now) => {
            const from = findCard(now, card.id);
            if (!from) return now;
            return {
                ...now,
                [from.column]: now[from.column].map((each) =>
                    each.id === card.id ? card : each,
                ),
            };
        });
        this.dialogOpen.set(false);
        this.message.set(`${card.title} saved.`);
        this.notify("Card saved", `${card.title} was updated.`);
    }
}
