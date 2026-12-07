<script setup lang="ts">
import { type DroppableEvent, useDragMonitor } from "@fragiola/dnd-vue";
import { FileImageIcon, FileTextIcon } from "@lucide/vue";
import { ref } from "vue";
import { Dnd } from "#/components/ui/dnd";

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

const places = ref<Record<string, string>>(
    Object.fromEntries(FILES.map((file) => [file.id, "inbox"])),
);
const message = ref("");

useDragMonitor((event) => {
    const { source, target } = event.operation;
    if (event.type === "drag-start")
        message.value = `Picked up ${nameOf(source.id)}.`;
    if (event.type === "drag-over" && target)
        message.value = `Over ${nameOf(target.id)}.`;
    if (event.type === "drop")
        message.value = target
            ? `${nameOf(source.id)} moved to ${nameOf(target.id)}.`
            : `${nameOf(source.id)} was not moved.`;
    if (event.type === "drag-cancel") message.value = "Cancelled.";
});

function onDrop(folder: Folder, event: DroppableEvent) {
    places.value = {
        ...places.value,
        [event.operation.source.id]: folder.id,
    };
}
</script>

<template>
    <div class="flex w-full flex-col gap-3">
        <div class="grid gap-3 sm:grid-cols-3">
            <Dnd.Droppable
                v-for="folder in FOLDERS"
                :id="folder.id"
                :key="folder.id"
                :accepts="folder.accepts"
                @drop="(event: DroppableEvent) => onDrop(folder, event)"
            >
                <section
                    :aria-label="folder.name"
                    class="flex min-h-40 flex-col gap-2 rounded-lg border border-palette-line p-3"
                >
                    <h3 class="text-sm font-medium">
                        {{ folder.name }}<span v-if="folder.accepts" class="font-normal text-palette-accent/85"> · images only</span>
                    </h3>
                    <Dnd.Draggable
                        v-for="file in FILES.filter((file) => places[file.id] === folder.id)"
                        :id="file.id"
                        :key="file.id"
                        :type="file.kind"
                        :keyboard="{ mode: 'targets' }"
                    >
                        <Dnd.Item :aria-label="file.name">
                            <component :is="file.kind === 'image' ? FileImageIcon : FileTextIcon" aria-hidden="true" />{{ file.name }}
                        </Dnd.Item>
                    </Dnd.Draggable>
                </section>
            </Dnd.Droppable>
        </div>
        <p role="status" class="text-xs text-palette-accent/85">{{ message }}</p>
    </div>
</template>
