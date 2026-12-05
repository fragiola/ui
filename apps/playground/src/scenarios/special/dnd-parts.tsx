import { moveBetween } from "@fragiola/dnd-react/sortable";
import { swapItems } from "@fragiola/dnd-react/swappable";
import { useState } from "react";
import { Dnd } from "#/components/ui/dnd";

// Every part and state, on a page: draggables (one with a handle, one
// disabled), drop targets (one taking only "card"s, one disabled), an empty
// sortable list that takes items (the dashed drop area), a sortable list
// with a disabled item, swappable tiles and a draggable shown by an
// overlay (its own scope, so the other drags show none). A source dragged
// over a target that refuses it turns the target danger.

export default function DndParts() {
    const [dropped, setDropped] = useState<string[]>([]);
    const [lists, setLists] = useState<Record<string, string[]>>({
        list: ["One", "Two", "Three"],
        empty: [],
    });
    const list = lists.list ?? [];
    const empty = lists.empty ?? [];
    const [tiles, setTiles] = useState(["A", "B", "C", "D"]);
    return (
        <div className="grid w-[48rem] max-w-full gap-8">
            <section className="flex flex-col gap-3">
                <h3 className="text-sm font-medium">Draggable, Droppable</h3>
                <div className="flex flex-wrap gap-3">
                    <Dnd.Draggable id="card" type="card">
                        <Dnd.Item aria-label="A card">A card</Dnd.Item>
                    </Dnd.Draggable>
                    <Dnd.Draggable id="note" type="note">
                        <Dnd.Item aria-label="A note">
                            <Dnd.DragHandle aria-label="Move the note" />A note
                            (handle)
                        </Dnd.Item>
                    </Dnd.Draggable>
                    <Dnd.Draggable id="locked" disabled>
                        <Dnd.Item aria-label="Disabled">Disabled</Dnd.Item>
                    </Dnd.Draggable>
                    <Dnd.Draggable id="ghost" scope="ghost" translate={false}>
                        <Dnd.Item aria-label="With an overlay">
                            With an overlay
                        </Dnd.Item>
                    </Dnd.Draggable>
                </div>
                <div className="grid grid-cols-3 gap-3">
                    <Dnd.Droppable
                        id="any"
                        onDrop={(event) =>
                            setDropped((now) => [
                                ...now,
                                String(event.operation.source.id),
                            ])
                        }
                    >
                        <div className="min-h-24 rounded-lg border border-palette-line p-3 text-sm">
                            Takes anything: {dropped.join(", ")}
                        </div>
                    </Dnd.Droppable>
                    <Dnd.Droppable id="cards" accepts={["card"]}>
                        <div className="min-h-24 rounded-lg border border-palette-line p-3 text-sm">
                            Cards only
                        </div>
                    </Dnd.Droppable>
                    <Dnd.Droppable id="off" disabled>
                        <div className="min-h-24 rounded-lg border border-palette-line p-3 text-sm">
                            Disabled
                        </div>
                    </Dnd.Droppable>
                </div>
            </section>
            <section className="grid grid-cols-2 gap-6">
                <div className="flex flex-col gap-3">
                    <h3 className="text-sm font-medium">Sortable</h3>
                    <Dnd.SortableGroup group="list" accepts={["empty"]}>
                        <Dnd.List>
                            {list.map((label, index) => (
                                <Dnd.Sortable
                                    key={label}
                                    id={label}
                                    index={index}
                                    group="list"
                                    accepts={["empty"]}
                                    disabled={label === "Three"}
                                    onSortEnd={(event) =>
                                        setLists((now) =>
                                            moveBetween(now, event),
                                        )
                                    }
                                >
                                    <Dnd.Item aria-label={label}>
                                        <Dnd.DragHandle
                                            aria-label={`Move ${label}`}
                                        />
                                        {label}
                                        {label === "Three" && " (disabled)"}
                                    </Dnd.Item>
                                </Dnd.Sortable>
                            ))}
                        </Dnd.List>
                    </Dnd.SortableGroup>
                </div>
                <div className="flex flex-col gap-3">
                    <h3 className="text-sm font-medium">An empty list</h3>
                    <Dnd.SortableGroup group="empty" accepts={["list"]}>
                        <Dnd.List>
                            {empty.map((label, index) => (
                                <Dnd.Sortable
                                    key={label}
                                    id={label}
                                    index={index}
                                    group="empty"
                                    accepts={["list"]}
                                    onSortEnd={(event) =>
                                        setLists((now) =>
                                            moveBetween(now, event),
                                        )
                                    }
                                >
                                    <Dnd.Item aria-label={label}>
                                        {label}
                                    </Dnd.Item>
                                </Dnd.Sortable>
                            ))}
                        </Dnd.List>
                    </Dnd.SortableGroup>
                </div>
            </section>
            <section className="flex flex-col gap-3">
                <h3 className="text-sm font-medium">Swappable</h3>
                <div className="grid grid-cols-4 gap-3">
                    {tiles.map((label, index) => (
                        <Dnd.Swappable
                            key={label}
                            id={label}
                            index={index}
                            group="tiles"
                            onSwap={({ source, target, canceled }) => {
                                if (canceled || !target) return;
                                setTiles((now) =>
                                    swapItems(now, source.index, target.index),
                                );
                            }}
                        >
                            <Dnd.Item
                                aria-label={label}
                                className="h-16 justify-center text-lg"
                            >
                                {label}
                            </Dnd.Item>
                        </Dnd.Swappable>
                    ))}
                </div>
            </section>
            <Dnd.DragOverlay scope="ghost">
                {(operation) => String(operation.source.id)}
            </Dnd.DragOverlay>
        </div>
    );
}
