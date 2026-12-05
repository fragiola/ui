import { createModel, type LayoutJson } from "@fragiola/dockable-react";
import { useState } from "react";
import { Dockable } from "#/components/ui/dockable";

// Dockable's panel: an editor's workspace, three tabsets of notes.

type DockTypes = { tabs: { note: { text: string } } };
const note = (label: string, text: string) => ({
    component: "note" as const,
    label,
    data: { text },
});
const WORKSPACE: LayoutJson<DockTypes> = {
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
                    note("README.md", "# Fragiola"),
                ],
            },
            {
                type: "row",
                weight: 40,
                children: [
                    {
                        type: "tabset",
                        children: [
                            note("Problems", "No problems in the workspace."),
                            note("Output", "Build finished in 1.2s."),
                        ],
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

export function Workspace() {
    const [model] = useState(() => createModel<DockTypes>(WORKSPACE));
    return (
        <Dockable.Template.Simple model={model} className="h-full">
            {(tab) => (
                <p className="p-3 font-mono text-xs text-palette-accent/85">
                    {tab.data.text}
                </p>
            )}
        </Dockable.Template.Simple>
    );
}
