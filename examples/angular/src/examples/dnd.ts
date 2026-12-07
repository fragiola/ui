import { Component, signal } from "@angular/core";
import { DND } from "#/components/ui/dnd";

// A sortable list in one element: fuiDndTemplateSimple renders each item as
// a row with a drag handle at its start and the content you give it. Drag a
// row by its grip and the others glide aside; drop it and `(reorder)` hands
// you the list in its new order. From the keyboard, Tab to a grip: Space or
// Enter grabs, the arrows move it slot by slot, Space or Enter drops and
// Escape puts it back. Right to left, the grip is on the right.
type Task = { id: string; title: string; due: string };

const TASKS: Task[] = [
    { id: "brief", title: "Write the launch brief", due: "Mon" },
    { id: "copy", title: "Review the landing copy", due: "Tue" },
    { id: "press", title: "Send the press kit", due: "Wed" },
    { id: "metrics", title: "Set up the launch metrics", due: "Thu" },
    { id: "retro", title: "Book the retrospective", due: "Fri" },
];

@Component({
    selector: "example-dnd",
    imports: [DND],
    host: { class: "contents" },
    template: `
        <div
            fuiDndTemplateSimple
            [items]="tasks()"
            [itemLabel]="titleOf"
            (reorder)="tasks.set($event)"
            aria-label="Launch tasks"
            class="w-full max-w-sm"
        >
            <ng-template let-task>
                <span class="min-w-0 flex-1 truncate">{{ task.title }}</span>
                <span class="text-xs text-palette-accent/85">{{ task.due }}</span>
            </ng-template>
        </div>
    `,
})
export default class DndExample {
    protected readonly tasks = signal(TASKS);
    protected readonly titleOf = (task: Task) => task.title;
}
