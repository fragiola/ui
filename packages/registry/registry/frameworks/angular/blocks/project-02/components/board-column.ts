import {
    afterNextRender,
    Component,
    computed,
    type ElementRef,
    Injector,
    inject,
    input,
    output,
    signal,
    viewChild,
} from "@angular/core";
import { LucidePlus } from "@lucide/angular";
import { Badge } from "#/atoms/badge";
import { CLICKABLE } from "#/atoms/clickable";
import { ATOMS_FIELDS } from "#/atoms/fields";
import {
    type CardActions,
    KanbanCard,
    type SortHandlers,
} from "#/blocks/project-02/components/kanban-card";
import { type Card, COLUMN_IDS, type COLUMNS } from "#/blocks/project-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { DND } from "#/ui/dnd";
import { FIELD } from "#/ui/field";

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** React's useId: the heading's id, per column. */
let ids = 0;

// A column of the board: its name, how many cards it holds (against its
// work-in-progress limit, danger past it), its cards in a list that
// scrolls, sorted and taking cards from every other column, and at its
// foot a way to add a card: a title typed in place (Enter adds it, Escape
// puts the button back). An empty column, or one the filters empty, keeps a
// drop area. React's `onAdd` is the `add` output. The host is the
// `<section>`.
@Component({
    selector: "[fuiBoardColumn]",
    imports: [
        Badge,
        CLICKABLE,
        ATOMS_FIELDS,
        DND,
        FIELD,
        KanbanCard,
        LucidePlus,
    ],
    host: {
        "[attr.aria-labelledby]": "headingId",
        "[class]": "section()",
    },
    template: `
        <header [class]="header">
            <h2 [id]="headingId" [class]="name">{{ column().name }}</h2>
            <span [class]="count">{{ filtered() ? cards().length + " of " + total() : total() }}</span>
            @if (column().limit !== undefined) {
                <span
                    fuiBadge
                    variant="outline"
                    [class]="limitClass()"
                    [attr.title]="'Work in progress limit: ' + column().limit"
                >{{ (over() ? "Over limit" : "Limit") + " " + total() + "/" + column().limit }}</span>
            }
        </header>
        <div
            fuiDndList
            [fuiDndSortableGroup]="column().id"
            [accepts]="columns"
            role="list"
            [attr.aria-labelledby]="headingId"
            [class]="list"
        >
            @for (card of cards(); track card.id) {
                <div
                    fuiKanbanCard
                    [card]="card"
                    [index]="$index"
                    [column]="column().id"
                    [hintId]="hintId()"
                    [sort]="sort()"
                    [actions]="actions()"
                ></div>
            }
        </div>
        @if (adding()) {
            <form
                #form
                [attr.aria-label]="'Add a card to ' + column().name"
                [class]="formClass"
                (submit)="submit($event)"
                (keydown)="keydown($event)"
            >
                <div fuiFieldRoot [invalid]="!!error()">
                    <label fuiFieldLabel [class]="hidden">Card title</label>
                    <div fuiFieldRow>
                        <div fuiFieldBody>
                            <input
                                fuiInput
                                name="title"
                                autocomplete="off"
                                placeholder="What needs doing?"
                                [value]="title()"
                                (valueChange)="change($event)"
                            />
                        </div>
                    </div>
                    @if (error(); as message) {
                        <span *fuiFieldError="true">{{ message }}</span>
                    }
                </div>
                <div [class]="buttons">
                    <button fuiClickableButton type="submit" size="sm" [class]="primary">Add card</button>
                    <button fuiClickableButton type="button" variant="ghost" size="sm" (click)="close()">Cancel</button>
                </div>
            </form>
        } @else {
            <button #addButton fuiClickableButton variant="ghost" size="sm" [class]="start" (click)="open()">
                <svg lucidePlus aria-hidden="true"></svg>
                Add a card
            </button>
        }
    `,
})
export class BoardColumn {
    readonly column = input.required<(typeof COLUMNS)[number]>();
    /** the cards the filters let through */
    readonly cards = input.required<readonly Card[]>();
    /** every card of the column */
    readonly total = input.required<number>();
    readonly filtered = input.required<boolean>();
    readonly hintId = input.required<string>();
    readonly sort = input.required<SortHandlers>();
    readonly actions = input.required<CardActions>();
    readonly add = output<string>();

    /** The host's class: React's on the `<section>`, merged with one a consumer gives. */
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly section = computed(() =>
        cn(
            foundation.panel(),
            "flex min-h-0 w-[min(18rem,calc(100cqw-3rem))] shrink-0 snap-start flex-col gap-2 p-2 @5xl:w-auto @5xl:min-w-0 @5xl:flex-1",
            this.userClass(),
        ),
    );
    protected readonly header = "flex items-center gap-2 px-1 pt-1";
    protected readonly name = "text-sm font-semibold";
    protected readonly count = "text-sm text-palette-accent/85";
    protected readonly list = "min-h-16 flex-1 overflow-y-auto rounded-lg p-1";
    protected readonly formClass = "flex flex-col gap-2 px-1";
    protected readonly hidden = "sr-only";
    protected readonly buttons = "flex gap-2";
    protected readonly primary = "palette-neutral";
    protected readonly start = "justify-start";
    protected readonly columns = COLUMN_IDS;
    protected readonly headingId = `project-02-column-${ids++}`;

    protected readonly adding = signal(false);
    protected readonly title = signal("");
    protected readonly error = signal("");
    protected readonly over = computed(() => {
        const limit = this.column().limit;
        return limit !== undefined && this.total() > limit;
    });
    protected readonly limitClass = computed(() =>
        cn("ms-auto", this.over() && "palette-danger"),
    );

    private readonly injector = inject(Injector);
    private readonly form = viewChild<ElementRef<HTMLFormElement>>("form");
    private readonly addButton =
        viewChild<ElementRef<HTMLButtonElement>>("addButton");

    // Once the change is drawn: the element to focus is a new one.
    private afterRender(focus: () => void): void {
        afterNextRender(() => setTimeout(focus), { injector: this.injector });
    }

    // The title's input takes the focus as it appears (React's autoFocus).
    protected open(): void {
        this.adding.set(true);
        this.afterRender(() =>
            this.form()
                ?.nativeElement.querySelector<HTMLInputElement>(
                    '[name="title"]',
                )
                ?.focus(),
        );
    }

    protected close(): void {
        this.adding.set(false);
        this.title.set("");
        this.error.set("");
        this.afterRender(() => this.addButton()?.nativeElement.focus());
    }

    protected change(value: string): void {
        this.title.set(value);
        this.error.set("");
    }

    protected keydown(event: KeyboardEvent): void {
        if (event.key === "Escape") this.close();
    }

    protected submit(event: Event): void {
        event.preventDefault();
        const title = this.title().trim();
        if (!title) {
            this.error.set("Give the card a title.");
            return;
        }
        this.add.emit(title);
        this.title.set("");
        this.error.set("");
    }
}
