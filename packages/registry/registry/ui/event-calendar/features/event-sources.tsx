"use client";

import { type AnyTypes, useCalendar } from "@fragiola/calendar-react";
import type { EventSourcesFeature } from "@fragiola/calendar-react/event-sources";
import type * as React from "react";
import { useCallback, useSyncExternalStore } from "react";
import { Spinner } from "#/ui/spinner";

// The event sources feature (`@fragiola/calendar-react/event-sources`) has no
// part: its state is the model's (`is("event-source-loading")`). The layer
// shows it with the registry's Spinner. Only this file reads the entry (its
// type: the feature itself is the app's to install).

// The registry's Spinner while a source (`sourceId`, else any) has a range
// being fetched; nothing otherwise. "Loading" unless named.
function Loading({
    sourceId,
    ...props
}: React.ComponentProps<"svg"> & {
    /** the source to watch; any source without it */
    sourceId?: string | undefined;
}) {
    const { model } = useCalendar<AnyTypes, readonly [EventSourcesFeature]>();
    const payload = sourceId === undefined ? {} : { sourceId };
    const subscribe = useCallback(
        (listener: () => void) => model.subscribe(listener),
        [model],
    );
    const loading = useSyncExternalStore(
        subscribe,
        () => model.is("event-source-loading", payload),
        () => false,
    );
    return loading ? <Spinner {...props} /> : null;
}

export { Loading };
