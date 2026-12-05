import { useState } from "react";
import { Dnd } from "#/components/ui/dnd";

// The same list and drop target under each condition, beside the default:
// a palette class (on the list, the template's className, and on the
// target: the outline and the fill take its `ring`), each density (the
// rows' height and padding follow the spacing scale), right-to-left (the
// grip on the right), and the other design axes on a frame. Sort a list or
// drag the chip onto its frame's target: the target shows the drop outline,
// and a refused drop turns it danger (each target takes only its own
// frame's chip). Dark comes from the toolbar.

const frames: {
    label: string;
    className?: string;
    attrs?: Record<string, string>;
}[] = [
    { label: "default" },
    { label: "palette-surface-blue", className: "palette-surface-blue" },
    { label: "palette-surface-rose", className: "palette-surface-rose" },
    { label: "dir=rtl", attrs: { dir: "rtl" } },
    { label: "density compact", attrs: { "data-density": "compact" } },
    { label: "density spacious", attrs: { "data-density": "spacious" } },
    { label: "radius flat", attrs: { "data-radius": "flat" } },
    { label: "radius full", attrs: { "data-radius": "full" } },
    { label: "text large", attrs: { "data-text": "large" } },
    { label: "elevation flat", attrs: { "data-elevation": "flat" } },
    { label: "elevation raised", attrs: { "data-elevation": "raised" } },
    { label: "motion none", attrs: { "data-motion": "none" } },
];

function Frame({ label, className }: { label: string; className?: string }) {
    const [items, setItems] = useState(["Alpha", "Bravo", "Charlie"]);
    return (
        <div className="flex flex-col gap-3">
            <Dnd.Template.Simple
                items={items}
                itemKey={(item) => `${label}-${item}`}
                itemLabel={(item) => item}
                onReorder={setItems}
                aria-label={label}
                className={className}
            />
            {/* The palette on Droppable's className, not the child's: cn
                lets the refused drop's danger replace it. */}
            <Dnd.Droppable
                id={`${label}-target`}
                accepts={[label]}
                className={className}
            >
                <div className="rounded-lg border border-palette-line p-3 text-xs text-palette-accent/85">
                    Drop this frame's chip here (the others are refused)
                </div>
            </Dnd.Droppable>
            <Dnd.Draggable id={`${label}-chip`} type={label}>
                <Dnd.Item aria-label={`${label} chip`} className="self-start">
                    Drag me onto the target
                </Dnd.Item>
            </Dnd.Draggable>
        </div>
    );
}

export default function DndMatrix() {
    return (
        <div className="grid w-[64rem] max-w-full grid-cols-1 gap-6 md:grid-cols-3">
            {frames.map(({ label, className, attrs }) => (
                <figure
                    key={label}
                    className="flex min-w-0 flex-col gap-2"
                    {...attrs}
                >
                    <figcaption className="text-xs text-palette-accent/85">
                        {label}
                    </figcaption>
                    <Frame label={label} className={className} />
                </figure>
            ))}
        </div>
    );
}
