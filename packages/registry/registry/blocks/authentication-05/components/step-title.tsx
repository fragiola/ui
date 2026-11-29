"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { Card } from "#/ui/card";

// A step's heading, the page's h1. When the block moves to a step, its
// heading takes the focus (`focus`), so a keyboard or screen reader user
// lands on what changed instead of on a button that is gone.
export function StepTitle({
    id,
    focus,
    children,
}: {
    id: string;
    focus: boolean;
    children: ReactNode;
}) {
    const heading = useRef<HTMLHeadingElement>(null);
    useEffect(() => {
        if (focus) heading.current?.focus();
    }, [focus]);
    return (
        <Card.Title
            as="h1"
            id={id}
            ref={heading}
            tabIndex={-1}
            className="outline-none"
        >
            {children}
        </Card.Title>
    );
}
