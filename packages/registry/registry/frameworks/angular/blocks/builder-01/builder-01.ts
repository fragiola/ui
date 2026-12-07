import {
    Component,
    computed,
    ElementRef,
    input,
    signal,
    viewChild,
} from "@angular/core";
import {
    createGridLayoutRef,
    type DropDetails,
} from "@fragiola/grid-layout-angular";
import { LucidePencil, LucideRotateCcw, LucideX } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
import { Announcer } from "#/blocks/builder-01/components/announcer";
import { WidgetBody } from "#/blocks/builder-01/components/widget-body";
import { WidgetCatalog } from "#/blocks/builder-01/components/widget-catalog";
import {
    BREAKPOINTS,
    COLUMNS,
    START_KINDS,
    START_LAYOUTS,
    WIDGETS,
    type WidgetKind,
} from "#/blocks/builder-01/data";
import { cn } from "#/lib/cn";
import { GRID_LAYOUT } from "#/ui/grid-layout";
import { Toggle } from "#/ui/toggle";
import { TOOLTIP } from "#/ui/tooltip";

// Builder 01 — a dashboard the user assembles: a catalog of widgets to
// drag onto a Grid Layout canvas (or bring in from the keyboard), cards to
// move, resize and remove, an edit mode that shows the handles and a view
// mode that hides them, and a reset to the starting dashboard. The grid is
// twelve columns wide and one on a phone; narrower than 48rem (the block's
// own width) the catalog sits above it.
//
// The layout never holds what a card shows: the block keeps each card's
// kind by its id. Saving the layout is the app's (`(layoutChange)`).
//
// A component on the consumer's element (`<div fuiBuilder01>`), the
// block's root; its one input is `class`, the palette channel
// (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** React's useId: the hint's and the title's ids apart from another builder's. */
let ids = 0;

const numberOf = (id: string) => Number(id.split("-")[1] ?? 1);

@Component({
    selector: "[fuiBuilder01]",
    imports: [
        CLICKABLE,
        TEXT,
        GRID_LAYOUT,
        Toggle,
        TOOLTIP,
        LucidePencil,
        LucideRotateCcw,
        LucideX,
        Announcer,
        WidgetBody,
        WidgetCatalog,
    ],
    host: { "[class]": "classes()" },
    template: `
        <header [class]="header">
            <div [class]="heading">
                <h1 fuiTextHeading [id]="titleId" [class]="titleClass">Dashboard builder</h1>
                <p role="status" [class]="status">{{ message() }}</p>
            </div>
            <div [class]="actions">
                <button fuiToggle variant="outline" size="sm" [pressed]="editing()" (pressedChange)="toggleEditing($event)">
                    <svg lucidePencil aria-hidden="true"></svg>Edit layout
                </button>
                <button fuiClickableButton variant="outline" size="sm" (click)="reset()">
                    <svg lucideRotateCcw aria-hidden="true"></svg>Reset
                </button>
            </div>
        </header>
        <div [class]="body">
            @if (editing()) {
                <aside fuiWidgetCatalog [gridLayoutRef]="gridLayoutRef" [nextId]="nextId" [hintId]="hintId"></aside>
            }
            <section [attr.aria-labelledby]="titleId" [class]="canvas">
                @if (empty()) {
                    <p [class]="emptyClass">
                        No widgets yet.
                        {{ editing() ? "Bring one in from the catalog, or reset the dashboard." : "Turn on Edit layout to add some." }}
                    </p>
                }
                <div
                    #grid
                    fuiGridLayoutRoot
                    [gridLayoutRef]="gridLayoutRef"
                    [defaultLayouts]="startLayouts"
                    [breakpoints]="breakpoints"
                    [cols]="columns"
                    [rowHeight]="rowHeight"
                    [draggable]="editing()"
                    [resizable]="editing()"
                    (dropped)="add($event)"
                    aria-label="Dashboard canvas"
                    [class]="gridClass"
                >
                    <span fuiAnnouncer [nameOf]="nameOf" (message)="message.set($event)"></span>
                    <div fuiGridLayoutCells></div>
                    <ng-template fuiGridLayoutItems let-item>
                        @let name = nameOf(item.id);
                        <div [fuiGridLayoutItem]="item.id" [attr.aria-label]="name">
                            <div fuiGridLayoutHeader>
                                @if (editing()) {
                                    <div fuiGridLayoutDragHandle [aria-label]="'Move ' + name" [attr.aria-describedby]="hintId"></div>
                                }
                                <span fuiGridLayoutTitle>{{ name }}</span>
                                @if (editing()) {
                                    <ng-container fuiTooltipRoot>
                                        <button
                                            fuiTooltipTrigger
                                            fuiClickableButton
                                            variant="icon"
                                            size="sm"
                                            shape="square"
                                            [class]="removeClass"
                                            [attr.aria-label]="'Remove ' + name"
                                            (click)="remove(item.id)"
                                        >
                                            <svg lucideX aria-hidden="true"></svg>
                                        </button>
                                        <ng-template fuiTooltipContent>Remove</ng-template>
                                    </ng-container>
                                }
                            </div>
                            <div fuiGridLayoutContent>
                                <div fuiWidgetBody [kind]="kindOf(item.id)" [index]="numberOf(item.id)"></div>
                            </div>
                            @if (editing()) {
                                <div fuiGridLayoutResizeHandle side="bottom-end"></div>
                            }
                        </div>
                    </ng-template>
                    <div fuiGridLayoutPlaceholder></div>
                </div>
            </section>
        </div>
        <div fuiGridLayoutDragPreview [gridLayoutRef]="gridLayoutRef">
            <ng-template let-state>{{ titleOf(state.data) }}</ng-template>
        </div>
    `,
})
export class Builder01 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface @container flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast",
            this.userClass(),
        ),
    );
    protected readonly header =
        "flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-palette-line px-4 py-3";
    protected readonly heading = "flex min-w-0 flex-1 flex-col";
    protected readonly titleClass = "text-lg";
    protected readonly status = "min-h-5 text-sm text-palette-accent/85";
    protected readonly actions = "flex items-center gap-2";
    protected readonly body =
        "flex min-h-0 flex-1 flex-col overflow-auto @3xl:flex-row @3xl:overflow-hidden";
    protected readonly canvas =
        "flex min-w-0 flex-1 flex-col gap-2 p-2 @3xl:min-h-0 @3xl:overflow-auto";
    protected readonly emptyClass = "px-2 pt-2 text-sm text-palette-accent/85";
    protected readonly gridClass = "min-h-40 flex-1";
    protected readonly removeClass = "-me-2";
    protected readonly startLayouts = START_LAYOUTS;
    protected readonly breakpoints = BREAKPOINTS;
    protected readonly columns = COLUMNS;
    protected readonly rowHeight = 64;
    protected readonly numberOf = numberOf;

    protected readonly gridLayoutRef = createGridLayoutRef();
    private readonly id = ++ids;
    protected readonly hintId = `builder-01-hint-${this.id}`;
    protected readonly titleId = `builder-01-title-${this.id}`;
    // Replaced, never mutated (as React's state).
    protected readonly kinds = signal<Record<string, WidgetKind>>(START_KINDS);
    protected readonly editing = signal(true);
    protected readonly message = signal("");
    private readonly grid = viewChild.required("grid", { read: ElementRef });

    protected readonly empty = computed(
        () => Object.keys(this.kinds()).length === 0,
    );

    protected readonly nameOf = (id: string) => {
        const kind = this.kinds()[id];
        return kind ? `${WIDGETS[kind].title} ${numberOf(id)}` : id;
    };

    // A new widget's id: its kind and the next number of that kind.
    protected readonly nextId = (kind: WidgetKind) => {
        const kinds = this.kinds();
        const numbers = Object.keys(kinds)
            .filter((id) => kinds[id] === kind)
            .map(numberOf);
        return `${kind}-${Math.max(0, ...numbers) + 1}`;
    };

    protected kindOf(id: string): WidgetKind {
        return this.kinds()[id] ?? "note";
    }

    protected titleOf(data: unknown): string | undefined {
        return WIDGETS[data as WidgetKind]?.title;
    }

    protected toggleEditing(next: boolean) {
        this.editing.set(next);
        this.message.set(
            next
                ? "Edit mode: drag, size and remove widgets."
                : "View mode: the layout is locked.",
        );
    }

    protected add({ item, data }: DropDetails) {
        this.kinds.update((all) => ({ ...all, [item.id]: data as WidgetKind }));
    }

    protected remove(id: string) {
        this.gridLayoutRef.current?.model.run("item.remove", { itemId: id });
        this.message.set(`${this.nameOf(id)} removed.`);
        this.kinds.update(({ [id]: _removed, ...rest }) => rest);
        // The focus was on the removed card's button: it goes to the first
        // card's handle, so the keyboard stays in the grid.
        requestAnimationFrame(() => {
            const grid = this.grid().nativeElement as HTMLElement;
            const handle = grid.querySelector<HTMLElement>(
                "[data-grid-layout-part=drag-handle]",
            );
            // No card left: back to the first drag source.
            const source = grid.ownerDocument.querySelector<HTMLElement>(
                "[data-slot=grid-layout-drag-source]",
            );
            (handle ?? source)?.focus();
        });
    }

    protected reset() {
        this.gridLayoutRef.current?.model.run("layouts.set", {
            layouts: START_LAYOUTS,
        });
        this.kinds.set(START_KINDS);
        this.message.set("The dashboard is back to its starting widgets.");
    }
}
