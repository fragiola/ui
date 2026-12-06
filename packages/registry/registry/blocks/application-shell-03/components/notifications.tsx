"use client";

import { BellIcon } from "lucide-react";
import { useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { NOTICES } from "#/blocks/application-shell-03/data";
import { foundation } from "#/families/foundation";
import { Avatar } from "#/ui/avatar";
import { Popover } from "#/ui/popover";
import { Tooltip } from "#/ui/tooltip";

// The bell and its popover: the latest notifications, the unread ones
// marked by a dot (and in their name, for a screen reader). Opening one
// marks it read; "Mark all as read" clears them all. The bell's name says
// how many are unread, and its dot is shown while any are.
export function Notifications() {
    const [unread, setUnread] = useState<ReadonlySet<string>>(
        () => new Set(NOTICES.slice(0, 2).map((notice) => notice.id)),
    );
    const read = (id: string) =>
        setUnread((ids) => {
            const next = new Set(ids);
            next.delete(id);
            return next;
        });
    return (
        <Tooltip.Root>
            <Popover.Root>
                <Popover.Trigger
                    render={
                        <Tooltip.Trigger
                            render={
                                <Clickable.Button
                                    variant="icon"
                                    shape="square"
                                    className="relative"
                                />
                            }
                        />
                    }
                    aria-label={
                        unread.size
                            ? `Notifications, ${unread.size} unread`
                            : "Notifications"
                    }
                >
                    <BellIcon />
                    {unread.size > 0 && (
                        <span
                            aria-hidden="true"
                            className="palette-danger absolute end-1.5 top-1.5 size-2 rounded-full bg-palette-base"
                        />
                    )}
                </Popover.Trigger>
                <Popover.Content
                    align="end"
                    sideOffset={4}
                    showClose={false}
                    className="w-80 max-w-[calc(100vw-2rem)] p-0"
                >
                    <div className="flex items-center justify-between gap-2 border-b border-palette-line p-3">
                        <Popover.Title>Notifications</Popover.Title>
                        <Clickable.Button
                            variant="ghost"
                            size="sm"
                            disabled={unread.size === 0}
                            onClick={() => setUnread(new Set())}
                        >
                            Mark all as read
                        </Clickable.Button>
                    </div>
                    <ul className="flex flex-col p-1">
                        {NOTICES.map((notice) => {
                            const isUnread = unread.has(notice.id);
                            return (
                                <li key={notice.id}>
                                    <button
                                        type="button"
                                        onClick={() => read(notice.id)}
                                        className={foundation.hover({
                                            class: [
                                                foundation.focusInset(),
                                                "flex w-full items-start gap-3 rounded-md p-2 text-start",
                                            ],
                                        })}
                                    >
                                        <Avatar.Root className="size-8">
                                            <Avatar.Fallback>
                                                {notice.initials}
                                            </Avatar.Fallback>
                                        </Avatar.Root>
                                        <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm">
                                            <span>
                                                <span className="font-medium">
                                                    {notice.who}
                                                </span>{" "}
                                                <span className="text-palette-accent/85">
                                                    {notice.what}
                                                </span>
                                            </span>
                                            <span className="text-xs text-palette-accent/85">
                                                {notice.when}
                                            </span>
                                        </span>
                                        {isUnread && (
                                            <>
                                                <span
                                                    aria-hidden="true"
                                                    className="palette-blue mt-1.5 size-2 shrink-0 rounded-full bg-palette-base"
                                                />
                                                <span className="sr-only">
                                                    , unread
                                                </span>
                                            </>
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </Popover.Content>
            </Popover.Root>
            <Tooltip.Content>Notifications</Tooltip.Content>
        </Tooltip.Root>
    );
}
