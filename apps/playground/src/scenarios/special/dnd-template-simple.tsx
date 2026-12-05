import { horizontalList } from "@fragiola/dnd-react/sortable";
import { useState } from "react";
import { Dnd } from "#/components/ui/dnd";

// Dnd.Template.Simple in its three shapes: plain strings (the item is its
// own key and label), objects with content after the grip, and a list that
// drags from anywhere on a row (`handle={false}`), laid out in a row with a
// horizontal strategy. Sort each with the pointer and the keyboard.

const FRUITS = ["Apple", "Banana", "Cherry", "Damson"];

const TASKS = [
    { id: 1, title: "Write the brief", owner: "Ada" },
    { id: 2, title: "Review the copy", owner: "Grace" },
    { id: 3, title: "Send the kit", owner: "Alan" },
];

const TAGS = ["Design", "Docs", "Bug", "Ready"];

export default function DndTemplateSimple() {
    const [fruits, setFruits] = useState(FRUITS);
    const [tasks, setTasks] = useState(TASKS);
    const [tags, setTags] = useState(TAGS);
    return (
        <div className="flex w-[40rem] max-w-full flex-col gap-8">
            <Dnd.Template.Simple
                items={fruits}
                onReorder={setFruits}
                aria-label="Fruits"
                className="max-w-xs"
            />
            <Dnd.Template.Simple
                items={tasks}
                itemLabel={(task) => task.title}
                onReorder={setTasks}
                aria-label="Tasks"
                className="max-w-sm"
            >
                {(task) => (
                    <>
                        <span className="flex-1">{task.title}</span>
                        <span className="text-xs text-palette-accent/85">
                            {task.owner}
                        </span>
                    </>
                )}
            </Dnd.Template.Simple>
            <p className="text-xs text-palette-accent/85">
                Order: {fruits.join(", ")} · {tasks.map((t) => t.id).join(", ")}{" "}
                · {tags.join(", ")}
            </p>
            <Dnd.Template.Simple
                items={tags}
                onReorder={setTags}
                handle={false}
                strategy={horizontalList}
                aria-label="Tags"
                className="flex-row"
            />
        </div>
    );
}
