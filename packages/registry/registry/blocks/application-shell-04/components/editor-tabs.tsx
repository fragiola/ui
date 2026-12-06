"use client";

import { XIcon } from "lucide-react";
import { Clickable } from "#/atoms/clickable";
import { FILES } from "#/blocks/application-shell-04/data";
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
            <div className="flex h-full items-center justify-center p-6 text-center text-sm text-palette-accent/85">
                Choose a file in the tree to open it here.
            </div>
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
                            <Tabs.Tab key={id} value={id}>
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
