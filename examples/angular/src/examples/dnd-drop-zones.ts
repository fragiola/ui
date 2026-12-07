import { Component, signal } from "@angular/core";
import { type DroppableEvent, injectDragMonitor } from "@fragiola/dnd-angular";
import { LucideFileImage, LucideFileText } from "@lucide/angular";
import { DND } from "#/components/ui/dnd";

// Drag into drop zones, composed from the parts: each file is a Draggable
// Item, each folder a Droppable. While a file is dragged, every folder that
// takes it shows the drop outline at half strength, and the one under it the
// full outline; "Images" takes only images, so a document over it turns it
// danger and nothing drops. From the keyboard, Tab to a file: Space or Enter
// grabs, the arrows go from folder to folder, Space or Enter drops. What
// happens is said in the app's own words, in a live region.
type Kind = "image" | "document";
type File = { id: string; name: string; kind: Kind };
type Folder = { id: string; name: string; accepts?: Kind[] };

const FILES: File[] = [
    { id: "cover", name: "cover.png", kind: "image" },
    { id: "brief", name: "brief.pdf", kind: "document" },
    { id: "logo", name: "logo.svg", kind: "image" },
    { id: "notes", name: "notes.md", kind: "document" },
];

const FOLDERS: Folder[] = [
    { id: "inbox", name: "Inbox" },
    { id: "images", name: "Images", accepts: ["image"] },
    { id: "archive", name: "Archive" },
];

const nameOf = (id: string | number) =>
    FILES.find((file) => file.id === id)?.name ??
    FOLDERS.find((folder) => folder.id === id)?.name ??
    String(id);

@Component({
    selector: "example-dnd-drop-zones",
    imports: [DND, LucideFileImage, LucideFileText],
    host: { class: "contents" },
    template: `
        <div class="flex w-full flex-col gap-3">
            <div class="grid gap-3 sm:grid-cols-3">
                @for (folder of folders; track folder.id) {
                    <section
                        [fuiDndDroppable]="folder.id"
                        [accepts]="folder.accepts"
                        (drop)="onDrop(folder, $event)"
                        [attr.aria-label]="folder.name"
                        class="flex min-h-40 flex-col gap-2 rounded-lg border border-palette-line p-3"
                    >
                        <h3 class="text-sm font-medium">
                            {{ folder.name }}@if (folder.accepts) {<span class="font-normal text-palette-accent/85"> · images only</span>}
                        </h3>
                        @for (file of filesIn(folder.id); track file.id) {
                            <div
                                fuiDndItem
                                [fuiDndDraggable]="file.id"
                                [type]="file.kind"
                                [keyboard]="{ mode: 'targets' }"
                                [attr.aria-label]="file.name"
                            >
                                @if (file.kind === "image") {
                                    <svg lucideFileImage aria-hidden="true"></svg>
                                } @else {
                                    <svg lucideFileText aria-hidden="true"></svg>
                                }
                                {{ file.name }}
                            </div>
                        }
                    </section>
                }
            </div>
            <p role="status" class="text-xs text-palette-accent/85">{{ message() }}</p>
        </div>
    `,
})
export default class DndDropZonesExample {
    protected readonly folders = FOLDERS;
    protected readonly places = signal<Record<string, string>>(
        Object.fromEntries(FILES.map((file) => [file.id, "inbox"])),
    );
    protected readonly message = signal("");

    constructor() {
        injectDragMonitor((event) => {
            const { source, target } = event.operation;
            if (event.type === "drag-start")
                this.message.set(`Picked up ${nameOf(source.id)}.`);
            if (event.type === "drag-over" && target)
                this.message.set(`Over ${nameOf(target.id)}.`);
            if (event.type === "drop")
                this.message.set(
                    target
                        ? `${nameOf(source.id)} moved to ${nameOf(target.id)}.`
                        : `${nameOf(source.id)} was not moved.`,
                );
            if (event.type === "drag-cancel") this.message.set("Cancelled.");
        });
    }

    protected filesIn(folder: string) {
        return FILES.filter((file) => this.places()[file.id] === folder);
    }

    protected onDrop(folder: Folder, event: DroppableEvent<"drop">) {
        this.places.update((now) => ({
            ...now,
            [event.operation.source.id]: folder.id,
        }));
    }
}
