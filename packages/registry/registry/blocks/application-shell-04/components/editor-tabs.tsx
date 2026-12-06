"use client";

import { XIcon } from "lucide-react";
import { Clickable } from "#/atoms/clickable";
import { FILES } from "#/blocks/application-shell-04/data";
import { Empty } from "#/ui/empty";
import { Tabs } from "#/ui/tabs";
import { Tooltip } from "#/ui/tooltip";

// The open files as tabs, the one in front showing its text. The arrows
// move between the tabs; the close button beside the strip closes the tab
// in front (a button inside a tab would be a control in a control). With
// no tab open, the panel says how to open one.
export function EditorTabs({
    tabs,
    active,
    onActivate,
    onClose,
}: {
    tabs: readonly string[];
    active: string | undefined;
    onActivate: (fileId: string) => void;
    onClose: (fileId: string) => void;
}) {
    if (!active) {
        return (
            <Empty.Root className="h-full">
                <Empty.Description>
                    Choose a file in the tree to open it here.
                </Empty.Description>
            </Empty.Root>
        );
    }
    return (
        <Tabs.Root
            value={active}
            onValueChange={(value) => onActivate(String(value))}
            className="flex h-full min-h-0 flex-col gap-0"
        >
            <div className="flex items-center gap-1 border-b border-palette-line pe-1">
                <div className="min-w-0 flex-1 overflow-x-auto">
                    <Tabs.List aria-label="Open files" className="w-max">
                        {tabs.map((id) => (
                            // An editor's tab strip is structure: square at
                            // every radius level (the shape policy).
                            <Tabs.Tab
                                key={id}
                                value={id}
                                className="rounded-none"
                            >
                                {FILES[id]?.label}
                            </Tabs.Tab>
                        ))}
                        <Tabs.Indicator />
                    </Tabs.List>
                </div>
                <Tooltip.Root>
                    <Tooltip.Trigger
                        render={
                            <Clickable.Button
                                variant="icon"
                                shape="square"
                                size="sm"
                                aria-label={`Close ${FILES[active]?.label}`}
                                onClick={() => onClose(active)}
                            />
                        }
                    >
                        <XIcon />
                    </Tooltip.Trigger>
                    <Tooltip.Content>Close tab</Tooltip.Content>
                </Tooltip.Root>
            </div>
            {tabs.map((id) => (
                <Tabs.Panel
                    key={id}
                    value={id}
                    className="min-h-0 flex-1 overflow-auto"
                >
                    <pre
                        dir="ltr"
                        className="p-4 font-mono text-xs leading-relaxed text-palette-accent/85"
                    >
                        {FILES[id]?.text}
                    </pre>
                </Tabs.Panel>
            ))}
        </Tabs.Root>
    );
}
