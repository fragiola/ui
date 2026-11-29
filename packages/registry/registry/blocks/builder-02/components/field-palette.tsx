"use client";

import type { GridLayoutRef } from "@fragiola/grid-layout-react";
import {
    CalendarIcon,
    ChevronDownIcon,
    CircleDotIcon,
    LetterTextIcon,
    type LucideIcon,
    MailIcon,
    SquareCheckIcon,
    TextIcon,
    ToggleRightIcon,
} from "lucide-react";
import { useRef } from "react";
import {
    FIELD_KINDS,
    FIELD_ROWS,
    type FieldKind,
    KIND_ORDER,
} from "#/blocks/builder-02/data";
import { GridLayout } from "#/ui/grid-layout";
import { Kbd } from "#/ui/kbd";

const ICONS: Record<FieldKind, LucideIcon> = {
    shortText: TextIcon,
    email: MailIcon,
    longText: LetterTextIcon,
    dropdown: ChevronDownIcon,
    radios: CircleDotIcon,
    checkbox: SquareCheckIcon,
    switch: ToggleRightIcon,
    date: CalendarIcon,
};

// The kinds of field to add. Each is a drag source outside the canvas (it
// takes the canvas's `gridLayoutRef`): drag one to where it goes, click or
// tap it to add it at the end, or focus it, press Enter, place it with the
// arrows and press Enter again.
export function FieldPalette({
    gridLayoutRef,
    nextId,
    onAppend,
    hintId,
}: {
    gridLayoutRef: GridLayoutRef;
    nextId: string;
    onAppend: (kind: FieldKind) => void;
    hintId: string;
}) {
    // A click that ends a drag is not a click: it moved.
    const pressed = useRef({ x: 0, y: 0 });
    return (
        <aside
            aria-labelledby={`${hintId}-title`}
            className="flex flex-col gap-3 p-4"
        >
            <h2 id={`${hintId}-title`} className="text-sm font-medium">
                Fields
            </h2>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2">
                {KIND_ORDER.map((kind) => {
                    const Icon = ICONS[kind];
                    return (
                        <li key={kind} className="min-w-0">
                            <GridLayout.DragSource
                                gridLayoutRef={gridLayoutRef}
                                itemId={nextId}
                                item={{ w: 1, h: FIELD_ROWS }}
                                data={kind}
                                aria-label={`${FIELD_KINDS[kind].title} field`}
                                aria-describedby={hintId}
                                className="w-full"
                                onPointerDown={(event) => {
                                    pressed.current = {
                                        x: event.clientX,
                                        y: event.clientY,
                                    };
                                }}
                                onClick={(event) => {
                                    const moved =
                                        Math.abs(
                                            event.clientX - pressed.current.x,
                                        ) +
                                        Math.abs(
                                            event.clientY - pressed.current.y,
                                        );
                                    if (moved < 4) onAppend(kind);
                                }}
                            >
                                <Icon aria-hidden="true" />
                                <span className="truncate">
                                    {FIELD_KINDS[kind].title}
                                </span>
                            </GridLayout.DragSource>
                        </li>
                    );
                })}
            </ul>
            <p id={hintId} className="text-xs text-palette-accent/85">
                Click a field to add it at the end, or drag it into place. With
                the keyboard, press <Kbd>Enter</Kbd> on a field, move it with
                the arrows and press <Kbd>Enter</Kbd> again; on a card,{" "}
                <Kbd>Space</Kbd> grabs it to reorder.
            </p>
        </aside>
    );
}
