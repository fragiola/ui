"use client";

import { useState } from "react";
import { Dnd } from "#/components/ui/dnd";

// A sortable list in one line: Dnd.Template.Simple renders each item as a
// row with a drag handle at its start and the content you give it. Drag a
// row by its grip and the others glide aside; drop it and `onReorder` hands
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

export default function DndExample() {
    const [tasks, setTasks] = useState(TASKS);
    return (
        <Dnd.Template.Simple
            items={tasks}
            itemLabel={(task) => task.title}
            onReorder={setTasks}
            aria-label="Launch tasks"
            className="w-full max-w-sm"
        >
            {(task) => (
                <>
                    <span className="min-w-0 flex-1 truncate">
                        {task.title}
                    </span>
                    <span className="text-xs text-palette-accent/85">
                        {task.due}
                    </span>
                </>
            )}
        </Dnd.Template.Simple>
    );
}
