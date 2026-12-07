import { Component, signal } from "@angular/core";
import { moveBetween, type SortEndEvent } from "@fragiola/dnd-angular/sortable";
import { DND } from "#/components/ui/dnd";

// A board with a drag handle and an overlay, composed from the parts: two
// lists, each a SortableGroup that takes the other's cards, inside a column
// that scrolls (and so clips). A card drags only from its grip. Because the
// columns clip, the cards keep `[translate]="false"`: while you drag, the
// card stays in its list as a dimmed placeholder, shifted to where it would
// land, and a DragOverlay shows a lifted copy under the pointer, above every
// column. From the keyboard, Tab to a grip: Space or Enter grabs, the
// arrows move it slot by slot and on into the other list, Space or Enter
// drops and Escape puts it back.
type Board = Record<"todo" | "done", string[]>;

const COLUMNS = [
    { id: "todo", name: "To do" },
    { id: "done", name: "Done" },
] as const;

const START: Board = {
    todo: ["Plan the sprint", "Fix the login bug", "Update the docs"],
    done: ["Ship the beta", "Hire a designer"],
};

const GROUPS = COLUMNS.map((column) => column.id);

@Component({
    selector: "example-dnd-board",
    imports: [DND],
    host: { class: "contents" },
    template: `
        <div class="grid w-full max-w-xl grid-cols-2 gap-3">
            @for (column of columns; track column.id) {
                <section [attr.aria-label]="column.name" class="flex min-w-0 flex-col gap-2">
                    <h3 class="text-sm font-medium">
                        {{ column.name }} <span class="font-normal text-palette-accent/85">{{ board()[column.id].length }}</span>
                    </h3>
                    <div
                        fuiDndList
                        [fuiDndSortableGroup]="column.id"
                        [accepts]="groups"
                        role="list"
                        class="max-h-56 overflow-auto rounded-lg p-1"
                    >
                        @for (title of board()[column.id]; track title) {
                            <div
                                fuiDndItem
                                [fuiDndSortable]="title"
                                [index]="$index"
                                [group]="column.id"
                                [accepts]="groups"
                                [translate]="false"
                                (sortEnd)="onSortEnd($event)"
                                role="listitem"
                                [attr.aria-label]="title"
                            >
                                <button type="button" fuiDndDragHandle [aria-label]="'Move ' + title"></button>
                                <span class="min-w-0 flex-1 truncate">{{ title }}</span>
                            </div>
                        }
                    </div>
                </section>
            }
            <ng-template fuiDndDragOverlay let-operation>{{ operation.source.id }}</ng-template>
        </div>
    `,
})
export default class DndBoardExample {
    protected readonly columns = COLUMNS;
    protected readonly groups = GROUPS;
    protected readonly board = signal(START);

    protected onSortEnd(event: SortEndEvent) {
        this.board.update((now) => moveBetween(now, event) as Board);
    }
}
