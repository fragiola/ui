"use client";

import {
    createModel,
    MAIN_LAYOUT,
    type Model,
    useModelState,
} from "@fragiola/dockable-react";
import {
    FolderTreeIcon,
    type LucideIcon,
    PanelRightIcon,
    TerminalIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Text } from "#/atoms/text";
import { ConsoleOutput } from "#/blocks/builder-03/components/console-output";
import { Explorer } from "#/blocks/builder-03/components/explorer";
import { FileEditor } from "#/blocks/builder-03/components/file-editor";
import { PropertiesPanel } from "#/blocks/builder-03/components/properties-panel";
import { useWide } from "#/blocks/builder-03/components/use-wide";
import {
    BORDERS,
    type DockTypes,
    FILES,
    fileTab,
    WORKSPACE,
} from "#/blocks/builder-03/data";
import { cn } from "#/lib/cn";
import { Dockable } from "#/ui/dockable";
import { Toggle } from "#/ui/toggle";

type Panel = keyof typeof BORDERS;

const PANELS: { panel: Panel; label: string; icon: LucideIcon }[] = [
    { panel: "explorer", label: "Explorer", icon: FolderTreeIcon },
    { panel: "properties", label: "Properties", icon: PanelRightIcon },
    { panel: "console", label: "Console", icon: TerminalIcon },
];

// Builder 03 — a workspace on Dockable: the project's files in a Tree
// explorer (a start border) that opens each one as an editor tab, editor
// tabs to move, split (drag one to a tabset's edge) and close, a
// properties panel (an end border) that follows the active tab, and a
// console (a bottom border). The toolbar's toggles open and close each
// border, as its own tab in the border's strip does. Below 900px of its
// own width the borders open over the editor and start closed, so the
// editor keeps the width; opening a file from the explorer there closes
// it again.
//
// The layout is the package's model, created once from `WORKSPACE`; save
// it with `model.get("layout-json")`, which is the app's call.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function Builder03({ className }: { className?: string }) {
    const [model] = useState(() => createModel<DockTypes>(WORKSPACE));
    const [root, wide] = useWide<HTMLDivElement>(900);

    // Docked and open on a wide workspace; over the editor and closed on
    // a narrow one.
    useEffect(() => {
        model.run("batch", {
            commands: [BORDERS.explorer, BORDERS.properties].map(
                (borderId) => ({
                    command: "border.configure" as const,
                    payload: {
                        borderId,
                        mode: wide ? ("docked" as const) : ("overlay" as const),
                        open: wide,
                    },
                }),
            ),
        });
    }, [model, wide]);

    // The tab in front of the active tabset, or of the first one before a
    // tabset was ever activated.
    const active = useModelState(
        (_state, m) => {
            const tabset = m.get("default-tabset", {});
            return tabset
                ? m.get("selected-tab-by", { tabsetId: tabset.id })
                : undefined;
        },
        { model },
    );
    const activeFileId =
        active?.component === "file" ? active.data.fileId : undefined;
    const openCount = useModelState(
        (_state, m) =>
            m.get("all-tabs").filter((tab) => tab.component === "file").length,
        { model },
    );
    const open = useModelState(
        (_state, m) => ({
            explorer: m.is("border-open", { borderId: BORDERS.explorer }),
            properties: m.is("border-open", { borderId: BORDERS.properties }),
            console: m.is("border-open", { borderId: BORDERS.console }),
        }),
        { model, isEqual: sameOpen },
    );

    const openFile = (fileId: string) => {
        const tab = model
            .get("all-tabs")
            .find(
                (each) =>
                    each.component === "file" && each.data.fileId === fileId,
            );
        if (tab) model.run("tab.select", { tabId: tab.id });
        else {
            const to =
                model.get("default-tabset", {})?.id ??
                model.get("root-row", {})?.id ??
                MAIN_LAYOUT;
            model.run("tab.add", { ...fileTab(fileId), to, select: true });
        }
        if (!wide) {
            model.run("border.configure", {
                borderId: BORDERS.explorer,
                open: false,
            });
            // The explorer the focus was in is gone: it goes to the file's
            // tab, in front of the editor.
            requestAnimationFrame(() =>
                root.current
                    ?.querySelector<HTMLElement>(
                        '[data-slot="dockable-tab"][aria-selected="true"]',
                    )
                    ?.focus(),
            );
        }
    };

    return (
        <div
            ref={root}
            className={cn(
                "palette-surface flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast",
                className,
            )}
        >
            <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-palette-line px-4 py-3">
                <div className="flex min-w-0 flex-1 basis-40 flex-col">
                    <Text.Heading className="text-lg">Workspace</Text.Heading>
                    <p
                        aria-live="polite"
                        className="min-h-5 font-mono text-xs leading-5 break-all text-palette-accent/85"
                    >
                        {activeFileId
                            ? FILES[activeFileId]?.path
                            : "No file open"}
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                    {PANELS.map(({ panel, label, icon: Icon }) => (
                        <Toggle
                            key={panel}
                            size="sm"
                            pressed={open[panel]}
                            onPressedChange={(next) =>
                                model.run("border.configure", {
                                    borderId: BORDERS[panel],
                                    open: next,
                                })
                            }
                        >
                            <Icon aria-hidden="true" />
                            {label}
                        </Toggle>
                    ))}
                </div>
            </header>
            <Workspace
                model={model}
                activeFileId={activeFileId}
                openCount={openCount}
                onOpen={openFile}
            />
        </div>
    );
}

function sameOpen(a: Record<Panel, boolean>, b: Record<Panel, boolean>) {
    return (
        a.explorer === b.explorer &&
        a.properties === b.properties &&
        a.console === b.console
    );
}

// The docking layout, from Template.Simple: tabs, splitters, the borders
// and the drop indicator. Popouts are off: a block ships no host page.
function Workspace({
    model,
    activeFileId,
    openCount,
    onOpen,
}: {
    model: Model<DockTypes>;
    activeFileId: string | undefined;
    openCount: number;
    onOpen: (fileId: string) => void;
}) {
    return (
        <Dockable.Template.Simple
            model={model}
            supportsPopout={false}
            className="min-h-0 flex-1"
        >
            {(tab) => {
                switch (tab.component) {
                    case "file":
                        return <FileEditor fileId={tab.data.fileId} />;
                    case "explorer":
                        return (
                            <Explorer
                                activeFileId={activeFileId}
                                onOpen={onOpen}
                            />
                        );
                    case "properties":
                        return (
                            <PropertiesPanel
                                fileId={activeFileId}
                                openCount={openCount}
                            />
                        );
                    case "console":
                        return <ConsoleOutput />;
                }
            }}
        </Dockable.Template.Simple>
    );
}
