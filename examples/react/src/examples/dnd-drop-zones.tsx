"use client";

import { useDragMonitor } from "@fragiola/dnd-react";
import { FileImage, FileText } from "lucide-react";
import { useState } from "react";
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

function Announcer({ onMessage }: { onMessage: (message: string) => void }) {
    useDragMonitor((event) => {
        const { source, target } = event.operation;
        if (event.type === "drag-start")
            onMessage(`Picked up ${nameOf(source.id)}.`);
        if (event.type === "drag-over" && target)
            onMessage(`Over ${nameOf(target.id)}.`);
        if (event.type === "drop")
            onMessage(
                target
                    ? `${nameOf(source.id)} moved to ${nameOf(target.id)}.`
                    : `${nameOf(source.id)} was not moved.`,
            );
        if (event.type === "drag-cancel") onMessage("Cancelled.");
    });
    return null;
}

export default function DndDropZonesExample() {
    const [places, setPlaces] = useState<Record<string, string>>(() =>
        Object.fromEntries(FILES.map((file) => [file.id, "inbox"])),
    );
    const [message, setMessage] = useState("");
    return (
        <div className="flex w-full flex-col gap-3">
            <Announcer onMessage={setMessage} />
            <div className="grid gap-3 sm:grid-cols-3">
                {FOLDERS.map((folder) => (
                    <Dnd.Droppable
                        key={folder.id}
                        id={folder.id}
                        accepts={folder.accepts}
                        onDrop={(event) =>
                            setPlaces((now) => ({
                                ...now,
                                [event.operation.source.id]: folder.id,
                            }))
                        }
                    >
                        <section
                            aria-label={folder.name}
                            className="flex min-h-40 flex-col gap-2 rounded-lg border border-palette-line p-3"
                        >
                            <h3 className="text-sm font-medium">
                                {folder.name}
                                {folder.accepts && (
                                    <span className="font-normal text-palette-accent/85">
                                        {" "}
                                        · images only
                                    </span>
                                )}
                            </h3>
                            {FILES.filter(
                                (file) => places[file.id] === folder.id,
                            ).map((file) => {
                                const Icon =
                                    file.kind === "image"
                                        ? FileImage
                                        : FileText;
                                return (
                                    <Dnd.Draggable
                                        key={file.id}
                                        id={file.id}
                                        type={file.kind}
                                        keyboard={{ mode: "targets" }}
                                    >
                                        <Dnd.Item aria-label={file.name}>
                                            <Icon aria-hidden="true" />
                                            {file.name}
                                        </Dnd.Item>
                                    </Dnd.Draggable>
                                );
                            })}
                        </section>
                    </Dnd.Droppable>
                ))}
            </div>
            <p role="status" className="text-xs text-palette-accent/85">
                {message}
            </p>
        </div>
    );
}
