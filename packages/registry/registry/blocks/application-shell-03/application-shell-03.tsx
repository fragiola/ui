"use client";

import { useEffect, useRef, useState } from "react";
import { Text } from "#/atoms/text";
import { AccountMenu } from "#/blocks/application-shell-03/components/account-menu";
import { MobileNav } from "#/blocks/application-shell-03/components/mobile-nav";
import { Notifications } from "#/blocks/application-shell-03/components/notifications";
import { TopNav } from "#/blocks/application-shell-03/components/top-nav";
import { pageOf } from "#/blocks/application-shell-03/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Toast } from "#/ui/toast";
import { Tooltip } from "#/ui/tooltip";

// Application Shell 03 — a top navigation: the header holds the app's mark,
// a navigation menu (links, and menus of the pages under them), the
// notifications popover and the avatar's menu. Under 42rem the navigation
// moves into a drawer behind a menu button. Choosing a page moves the focus
// to its title. Mount it around the app's routes.
//
// The one prop is `className`, the palette channel (`palette-surface-blue`).
export function ApplicationShell03({ className }: { className?: string }) {
    const [current, setCurrent] = useState("home");
    const page = pageOf(current);
    const content = useRef<HTMLElement>(null);
    const shown = useRef(current);
    useEffect(() => {
        if (shown.current === current) return;
        shown.current = current;
        content.current?.querySelector<HTMLElement>("h1")?.focus();
    }, [current]);
    return (
        <Toast.Provider>
            <div
                className={cn(
                    "palette-surface @container flex min-h-full w-full flex-col bg-palette-base text-palette-contrast",
                    className,
                )}
            >
                <header className="flex h-14 shrink-0 items-center gap-2 border-b border-palette-line px-3 @3xl:gap-6 @3xl:px-6">
                    <div className="@2xl:hidden">
                        <MobileNav current={current} onNavigate={setCurrent} />
                    </div>
                    <span className="flex items-center gap-2 font-semibold">
                        <span
                            aria-hidden="true"
                            className="palette-neutral flex size-7 items-center justify-center rounded-md bg-palette-base text-sm text-palette-contrast"
                        >
                            A
                        </span>
                        Acme
                    </span>
                    <div className="hidden @2xl:block">
                        <TopNav current={current} onNavigate={setCurrent} />
                    </div>
                    <Tooltip.Provider>
                        <div className="ms-auto flex items-center gap-1">
                            <Notifications />
                            <AccountMenu onNavigate={setCurrent} />
                        </div>
                    </Tooltip.Provider>
                </header>
                <main
                    ref={content}
                    className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-4 @3xl:p-6"
                >
                    <div className="flex flex-col gap-1">
                        <Text.Heading tabIndex={-1} className="outline-none">
                            {page.title}
                        </Text.Heading>
                        <p className="text-sm text-palette-accent/85">
                            {page.description}
                        </p>
                    </div>
                    <div className="grid gap-4 @xl:grid-cols-3">
                        <div
                            className={foundation.panel({
                                class: "aspect-video",
                            })}
                        />
                        <div
                            className={foundation.panel({
                                class: "aspect-video",
                            })}
                        />
                        <div
                            className={foundation.panel({
                                class: "aspect-video",
                            })}
                        />
                    </div>
                    <div
                        className={foundation.panel({
                            class: "min-h-64 flex-1",
                        })}
                    />
                </main>
            </div>
            <Toast.Template.Simple />
        </Toast.Provider>
    );
}
