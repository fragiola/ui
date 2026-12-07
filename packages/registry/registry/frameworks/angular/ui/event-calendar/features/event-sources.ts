import { Component, computed, effect, input, signal } from "@angular/core";
import { type AnyTypes, injectCalendar } from "@fragiola/calendar-angular";
import type { EventSourcesFeature } from "@fragiola/calendar-angular/event-sources";
import type { cn } from "#/lib/cn";
import { Spinner } from "#/ui/spinner";

// The event sources feature (`@fragiola/calendar-angular/event-sources`), in
// Angular (React's: ui/event-calendar/features/event-sources.tsx), has no
// part: its state is the model's (`is("event-source-loading")`). The layer
// shows it with the registry's Spinner. Only this file reads the entry (its
// type: the feature itself is the app's to install).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/**
 * The registry's Spinner while a source (`sourceId`, else any) has a range
 * being fetched; nothing otherwise. "Loading" unless named (`label`); its
 * `class` goes to the Spinner.
 *
 *   <span fuiEventCalendarLoading></span>
 */
@Component({
    selector: "[fuiEventCalendarLoading]",
    imports: [Spinner],
    host: { class: "contents" },
    template: `@if (loading()) {<svg fuiSpinner [aria-label]="label()" [class]="userClass()"></svg>}`,
})
export class EventCalendarLoading {
    /** the source to watch; any source without it */
    readonly sourceId = input<string | undefined>(undefined);
    readonly label = input("Loading");
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly #model = injectCalendar<AnyTypes, readonly [EventSourcesFeature]>()
        .model;
    /** bumped by every change of the model */
    readonly #version = signal(0);
    protected readonly loading = computed(() => {
        this.#version();
        const sourceId = this.sourceId();
        return this.#model().is(
            "event-source-loading",
            sourceId === undefined ? {} : { sourceId },
        );
    });

    constructor() {
        effect((onCleanup) => {
            onCleanup(
                this.#model().subscribe(() =>
                    this.#version.update((n) => n + 1),
                ),
            );
        });
    }
}
