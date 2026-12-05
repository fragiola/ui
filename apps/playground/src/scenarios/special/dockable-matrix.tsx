import { createModel, type LayoutJson } from "@fragiola/dockable-react";
import { useState } from "react";
import { Dockable } from "#/components/ui/dockable";
import { cn } from "#/lib/cn";

// The same layout under each condition, side by side with the default: a
// palette class on the root (it re-tints every part from the one palette:
// the tabsets' line, the selected tab's ring marker, the splitters, the
// drop indicator), one on an outer element, each density (the header's
// floor, the gaps and the splitters' hit areas follow the spacing scale),
// right-to-left (the tabs and the rows run from the right), and the other
// design axes set on a frame. The handle levels have their own scenario
// (dockable-handles). Drag a tab, or Tab onto a splitter, in any of them.
const frames: {
    label: string;
    className?: string;
    outer?: string;
    attrs?: Record<string, string>;
}[] = [
    { label: "default" },
    { label: "palette-surface-blue (root)", className: "palette-surface-blue" },
    { label: "palette-surface-rose (outer)", outer: "palette-surface-rose" },
    {
        label: "palette-surface-green (root)",
        className: "palette-surface-green",
    },
    { label: "dir=rtl", attrs: { dir: "rtl" } },
    { label: "density compact", attrs: { "data-density": "compact" } },
    { label: "density spacious", attrs: { "data-density": "spacious" } },
    { label: "radius flat", attrs: { "data-radius": "flat" } },
    { label: "radius full", attrs: { "data-radius": "full" } },
    { label: "text large", attrs: { "data-text": "large" } },
    { label: "motion none", attrs: { "data-motion": "none" } },
    { label: "handle ide", attrs: { "data-handle": "ide" } },
];

type Types = { tabs: { note: { text: string } } };

const note = (label: string, text: string) => ({
    component: "note" as const,
    label,
    data: { text },
});

const json: LayoutJson<Types> = {
    version: 1,
    root: {
        type: "row",
        children: [
            {
                type: "tabset",
                weight: 60,
                children: [
                    note("app.tsx", "export function App() { … }"),
                    note("theme.css", ".palette-brand { … }"),
                ],
            },
            {
                type: "row",
                weight: 40,
                children: [
                    {
                        type: "tabset",
                        children: [note("Problems", "No problems.")],
                    },
                    {
                        type: "tabset",
                        children: [note("Terminal", "$ pnpm dev")],
                    },
                ],
            },
        ],
    },
};

export default function DockableMatrix() {
    return (
        <div className="grid w-[60rem] max-w-full grid-cols-1 gap-4 sm:grid-cols-2">
            {frames.map(({ label, className, outer, attrs }) => (
                <figure
                    key={label}
                    className={cn("flex flex-col gap-1", outer)}
                    {...attrs}
                >
                    <figcaption className="text-xs text-palette-accent/85">
                        {label}
                    </figcaption>
                    <Layout className={className} />
                </figure>
            ))}
        </div>
    );
}

function Layout({ className }: { className?: string }) {
    const [model] = useState(() => createModel<Types>(json));
    return (
        <Dockable.Template.Simple
            model={model}
            className={cn("h-56 rounded-lg", className)}
        >
            {(tab) => (
                <p className="p-3 font-mono text-xs text-palette-accent/85">
                    {tab.data.text}
                </p>
            )}
        </Dockable.Template.Simple>
    );
}
