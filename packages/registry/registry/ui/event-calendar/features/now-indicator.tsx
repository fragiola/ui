"use client";

import {
    NowIndicator as NowIndicatorPrimitive,
    type NowIndicatorProps,
} from "@fragiola/calendar-react/now-indicator";
import { schedule } from "#/families/schedule";
import { withClass } from "../parts";

// The now indicator feature's part (`@fragiola/calendar-react/now-indicator`):
// the current time in today's Column. Only this file imports the entry.

// The current time: `palette-danger`'s line across today's column, a dot at
// its inline start, over the events; the engine's clock moves it.
function NowIndicator({ className, ...props }: NowIndicatorProps) {
    return (
        <NowIndicatorPrimitive
            data-slot="event-calendar-now-indicator"
            className={withClass(schedule.nowIndicator(), className)}
            {...props}
        />
    );
}

export { NowIndicator };
