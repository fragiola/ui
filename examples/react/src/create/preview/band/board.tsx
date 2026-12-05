import { moveBetween, type SortEndEvent } from "@fragiola/dnd-react/sortable";
import { useState } from "react";
import { Dnd } from "#/components/ui/dnd";

// DnD's panel: a board of three lists, each a SortableGroup that takes the
// others' cards. A card drags by its grip; while it drags it stays in its
// list as a dimmed placeholder and the overlay carries a lifted copy, so a
// list that scrolls never clips it.

type Board = Record<"todo" | "doing" | "done", string[]>;

const COLUMNS = [
    { id: "todo", name: "To do" },
    { id: "doing", name: "Doing" },
    { id: "done", name: "Done" },
] as const;

const START: Board = {
    todo: [
        "Plan the sprint",
        "Fix the login bug",
        "Update the docs",
        "Audit the palettes",
    ],
    doing: ["Port the data grid", "Write the release notes"],
    done: ["Ship the beta", "Hire a designer", "Draft the roadmap"],
};

const GROUPS = COLUMNS.map((column) => column.id);

export function TaskBoard() {
    const [board, setBoard] = useState(START);
    const onSortEnd = (event: SortEndEvent) =>
        setBoard((now) => moveBetween(now, event) as Board);
    return (
        <div className="grid h-full grid-cols-3 gap-3 p-3">
            {COLUMNS.map((column) => (
                <section
                    key={column.id}
                    aria-label={column.name}
                    className="flex min-h-0 min-w-0 flex-col gap-2"
                >
                    <span className="px-1 text-sm font-medium">
                        {column.name}{" "}
                        <span className="font-normal text-palette-accent/85">
                            {board[column.id].length}
                        </span>
                    </span>
                    <Dnd.SortableGroup group={column.id} accepts={GROUPS}>
                        <Dnd.List
                            role="list"
                            className="min-h-0 flex-1 overflow-auto rounded-lg p-1"
                        >
                            {board[column.id].map((title, index) => (
                                <Dnd.Sortable
                                    key={title}
                                    id={title}
                                    index={index}
                                    group={column.id}
                                    accepts={GROUPS}
                                    translate={false}
                                    onSortEnd={onSortEnd}
                                >
                                    <Dnd.Item
                                        role="listitem"
                                        aria-label={title}
                                    >
                                        <Dnd.DragHandle
                                            aria-label={`Move ${title}`}
                                        />
                                        <span className="min-w-0 flex-1 truncate">
                                            {title}
                                        </span>
                                    </Dnd.Item>
                                </Dnd.Sortable>
                            ))}
                        </Dnd.List>
                    </Dnd.SortableGroup>
                </section>
            ))}
            <Dnd.DragOverlay>
                {(operation) => String(operation.source.id)}
            </Dnd.DragOverlay>
        </div>
    );
}
