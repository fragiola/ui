"use client";

import {
    LinkHandle as LinkHandlePrimitive,
    type LinkHandleProps,
    LinkPreview as LinkPreviewPrimitive,
    type LinkPreviewProps,
    type LinkPreviewState,
} from "@fragiola/gantt-react/linking";
import { timeline } from "#/families/timeline";
import { cn } from "#/lib/cn";
import { withClass, withStateClass } from "../parts";

// The linking feature's parts (`@fragiola/gantt-react/linking`): the handles
// a bar renders to draw a link from either end of its task, and the link
// being drawn. Only this file imports the entry. Enter on a focused timeline
// cell links by keyboard.

// A handle that starts a link from its bar's `end` (`start` or `finish`),
// inside a Bar: a `ring` ring past that end, shown while the row's timeline
// cell is hovered, the cursor a crosshair. Hidden from assistive technology.
function LinkHandle({ className, ...props }: LinkHandleProps) {
    return (
        <LinkHandlePrimitive
            data-slot="gantt-link-handle"
            className={withClass(timeline.linkHandle(), className)}
            {...props}
        />
    );
}

// The link being drawn, once inside the Root (with Links: it is a path in
// their layer): a dashed `ring` stroke, `palette-danger` while the target
// is refused.
function LinkPreview({ className, ...props }: LinkPreviewProps) {
    return (
        <LinkPreviewPrimitive
            data-slot="gantt-link-preview"
            className={withStateClass(
                (state: LinkPreviewState) =>
                    cn(
                        timeline.linkPreview(),
                        state.preview?.refused && timeline.danger(),
                    ),
                className,
            )}
            {...props}
        />
    );
}

export { LinkHandle, LinkPreview };
