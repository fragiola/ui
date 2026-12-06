"use client";

import { PanelRightOpenIcon } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { Clickable } from "#/atoms/clickable";
import { Drawer } from "#/ui/drawer";

type Side = "left" | "right";

// The inline end, as Drawer's physical side: the right in a left-to-right
// page, the left in a right-to-left one.
const inlineEnd = (element: Element | null): Side =>
    element && getComputedStyle(element).direction === "rtl" ? "left" : "right";

// Narrow, the side panel goes behind this button: a drawer from the inline
// end holding the same panel (the month, the team's calendars). Controlled,
// so picking a date can close it.
export function CalendarsDrawer({
    open,
    onOpenChange,
    children,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    children: ReactNode;
}) {
    const trigger = useRef<HTMLButtonElement>(null);
    const [side, setSide] = useState<Side>("right");
    // Opening reads the reading direction off the mounted trigger, while
    // rendering: the popup mounts on its side from the first frame.
    const [shown, setShown] = useState(open);
    if (shown !== open) {
        setShown(open);
        if (open) setSide(inlineEnd(trigger.current));
    }
    return (
        <Drawer.Root
            swipeDirection={side}
            open={open}
            onOpenChange={onOpenChange}
        >
            <Drawer.Trigger
                ref={trigger}
                render={<Clickable.Button variant="outline" />}
            >
                <PanelRightOpenIcon className="rtl:-scale-x-100" />
                Calendars
            </Drawer.Trigger>
            <Drawer.Portal>
                <Drawer.Backdrop />
                <Drawer.Viewport side={side}>
                    <Drawer.Popup side={side}>
                        <Drawer.Content>
                            <Drawer.Header>
                                <Drawer.Title>Calendars</Drawer.Title>
                                <Drawer.Description>
                                    Go to a date, and pick the calendars shown.
                                </Drawer.Description>
                            </Drawer.Header>
                            <Drawer.Body>{children}</Drawer.Body>
                            <Drawer.Footer>
                                <Drawer.Close
                                    render={
                                        <Clickable.Button variant="outline" />
                                    }
                                >
                                    Done
                                </Drawer.Close>
                            </Drawer.Footer>
                        </Drawer.Content>
                    </Drawer.Popup>
                </Drawer.Viewport>
            </Drawer.Portal>
        </Drawer.Root>
    );
}
