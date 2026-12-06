"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { Text } from "#/atoms/text";
import { EditorTabs } from "#/blocks/application-shell-04/components/editor-tabs";
import { FileTree } from "#/blocks/application-shell-04/components/file-tree";
import { FIRST_FILE } from "#/blocks/application-shell-04/data";
import { cn } from "#/lib/cn";
import { Splitter } from "#/ui/splitter";

// Application Shell 04 — an explorer: the project's files in a Tree, in a
// Splitter pane beside the open files in tabs. Choosing a file opens it in
// a tab, or brings its tab to the front; closing the tab in front shows
// the one before it. The separator resizes the panes by pointer, or with
// the arrows once focused (Enter collapses the tree). Under 40rem the
// panes stack, the tree above the tabs, and the separator resizes them
// vertically.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).

// Below this inline size the panes stack.
const STACK_BELOW_REM = 40;

export function ApplicationShell04({ className }: { className?: string }) {
    const root = useRef<HTMLDivElement>(null);
    const stacked = useStacked(root);
    const [tabs, setTabs] = useState<readonly string[]>([FIRST_FILE]);
    const [active, setActive] = useState<string | undefined>(FIRST_FILE);
    const open = (id: string) => {
        setTabs((open) => (open.includes(id) ? open : [...open, id]));
        setActive(id);
    };
    const close = (id: string) => {
        const index = tabs.indexOf(id);
        const rest = tabs.filter((tab) => tab !== id);
        setTabs(rest);
        if (active === id) setActive(rest[Math.max(0, index - 1)]);
    };
    return (
        <div
            ref={root}
            className={cn(
                "palette-surface flex h-full min-h-[32rem] w-full flex-col bg-palette-base text-palette-contrast",
                className,
            )}
        >
            <header className="flex h-12 shrink-0 items-center border-b border-palette-line px-4">
                <Text.Heading className="text-sm">acme-web</Text.Heading>
            </header>
            <main className="flex min-h-0 flex-1">
                <Splitter.Group
                    // A new orientation is a new layout: the group starts over.
                    key={stacked ? "stacked" : "side"}
                    orientation={stacked ? "vertical" : "horizontal"}
                    className="h-full w-full"
                >
                    <Splitter.Panel
                        id="files"
                        defaultSize={stacked ? "40%" : "30%"}
                        minSize={stacked ? "20%" : "10rem"}
                        maxSize="70%"
                        collapsible
                    >
                        <section
                            aria-label="Explorer"
                            className="h-full overflow-auto p-1"
                        >
                            <FileTree active={active} onOpen={open} />
                        </section>
                    </Splitter.Panel>
                    <Splitter.Separator aria-label="Resize the explorer">
                        <Splitter.Grip />
                    </Splitter.Separator>
                    <Splitter.Panel id="editor" minSize="30%">
                        <section aria-label="Editor" className="h-full">
                            <EditorTabs
                                tabs={tabs}
                                active={active}
                                onActivate={setActive}
                                onClose={close}
                            />
                        </section>
                    </Splitter.Panel>
                </Splitter.Group>
            </main>
        </div>
    );
}

// Whether the block is narrower than STACK_BELOW_REM, measured on the
// block itself (not the window), so it stacks in a narrow column too.
function useStacked(element: RefObject<HTMLElement | null>) {
    const [stacked, setStacked] = useState(false);
    useEffect(() => {
        const node = element.current;
        if (!node) return;
        const observer = new ResizeObserver(([entry]) => {
            if (!entry) return;
            const rem = Number.parseFloat(
                getComputedStyle(document.documentElement).fontSize,
            );
            setStacked(entry.contentRect.width < STACK_BELOW_REM * rem);
        });
        observer.observe(node);
        return () => observer.disconnect();
    }, [element]);
    return stacked;
}
