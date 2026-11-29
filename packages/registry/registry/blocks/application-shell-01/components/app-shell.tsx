"use client";

import { ChevronRightIcon } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { AppSidebar } from "#/blocks/application-shell-01/components/app-sidebar";
import {
    type Page,
    type PageId,
    pageOf,
    WORKSPACE,
} from "#/blocks/application-shell-01/data";
import { cn } from "#/lib/cn";
import { Breadcrumb } from "#/ui/breadcrumb";
import { Separator } from "#/ui/separator";
import { Sidebar } from "#/ui/sidebar";
import { Toast } from "#/ui/toast";

// The frame: the sidebar (it collapses to icons from its trigger, the rail
// or Ctrl/⌘+B, and is a drawer below 42rem), and beside it the page, under a
// header with the trigger and the breadcrumb of where you are. The shell
// keeps the current page; `children` draws it, so another block can live
// in this shell (Dashboard 01 does), and moves the focus to its `h1` when
// it changes. Its toasts (the user menu's) have
// their own provider and stack.
//
// `className` is the palette channel of the page (the Inset): a
// surface-tier palette replaces its floor. The sidebar stays raised.
export function AppShell({
    className,
    children,
}: {
    className?: string;
    children: (page: Page) => ReactNode;
}) {
    const [current, setCurrent] = useState<PageId>("overview");
    const page = pageOf(current);
    // The focus follows the page: a new one moves it to its title. The
    // first render (and Strict Mode's second run) moves nothing.
    const content = useRef<HTMLDivElement>(null);
    const shown = useRef(current);
    useEffect(() => {
        if (shown.current === current) return;
        shown.current = current;
        content.current?.querySelector<HTMLElement>("h1")?.focus();
    }, [current]);
    return (
        <Toast.Provider>
            <Sidebar.Provider>
                <AppSidebar current={current} onNavigate={setCurrent} />
                <Sidebar.Inset className={cn("@container", className)}>
                    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-palette-line px-3">
                        <Sidebar.Trigger />
                        <Separator orientation="vertical" className="h-4" />
                        <Breadcrumb.Root>
                            <Breadcrumb.List>
                                <Breadcrumb.Item className="hidden @md:inline-flex">
                                    <Breadcrumb.Link
                                        href="#overview"
                                        onClick={(event) => {
                                            event.preventDefault();
                                            setCurrent("overview");
                                        }}
                                    >
                                        {WORKSPACE.name}
                                    </Breadcrumb.Link>
                                </Breadcrumb.Item>
                                <Breadcrumb.Separator className="hidden @md:inline-flex">
                                    <ChevronRightIcon className="rtl:-scale-x-100" />
                                </Breadcrumb.Separator>
                                <Breadcrumb.Item>
                                    {page.section}
                                </Breadcrumb.Item>
                                <Breadcrumb.Separator>
                                    <ChevronRightIcon className="rtl:-scale-x-100" />
                                </Breadcrumb.Separator>
                                <Breadcrumb.Item>
                                    <Breadcrumb.Page>
                                        {page.title}
                                    </Breadcrumb.Page>
                                </Breadcrumb.Item>
                            </Breadcrumb.List>
                        </Breadcrumb.Root>
                    </header>
                    <div
                        ref={content}
                        className="flex min-w-0 flex-1 flex-col gap-4 p-4 @3xl:p-6"
                    >
                        {children(page)}
                    </div>
                </Sidebar.Inset>
            </Sidebar.Provider>
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}
