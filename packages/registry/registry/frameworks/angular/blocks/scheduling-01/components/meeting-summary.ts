import { Component, computed, input } from "@angular/core";
import {
    LucideCalendar,
    LucideClock,
    LucideGlobe,
    LucideVideo,
} from "@lucide/angular";
import { TEXT } from "#/atoms/text";
import {
    formatDate,
    HOST,
    type PlainDate,
    type Slot,
    TIME_ZONES,
    whenIn,
} from "#/blocks/scheduling-01/data";
import { AVATAR } from "#/ui/avatar";

// The meeting being booked: who with, how long, where, and the date and
// time chosen so far. The block's title is its heading. A column beside the
// booking from 56rem, above it below, divided by a line. The host is the
// `<aside fuiMeetingSummary>`.
@Component({
    selector: "[fuiMeetingSummary]",
    imports: [
        TEXT,
        AVATAR,
        LucideCalendar,
        LucideClock,
        LucideGlobe,
        LucideVideo,
    ],
    host: {
        "aria-label": "Meeting",
        class: "flex flex-col gap-4 border-b border-palette-line p-6 @4xl:w-72 @4xl:shrink-0 @4xl:border-e @4xl:border-b-0",
    },
    template: `
        <div [class]="person">
            <span fuiAvatarRoot [class]="avatar">
                <span fuiAvatarFallback aria-hidden="true">{{ host.initials }}</span>
            </span>
            <div [class]="personText">
                <span [class]="name">{{ host.name }}</span>
                <span [class]="meta">{{ host.role }}</span>
            </div>
        </div>
        <h1 fuiTextHeading>Book an {{ host.meeting.toLowerCase() }}</h1>
        <ul [class]="facts">
            <li [class]="fact">
                <svg lucideClock aria-hidden="true" [class]="icon"></svg>
                {{ host.minutes }} minutes
            </li>
            <li [class]="fact">
                <svg lucideVideo aria-hidden="true" [class]="icon"></svg>
                {{ host.where }}
            </li>
            <li [class]="fact">
                <svg lucideGlobe aria-hidden="true" [class]="icon"></svg>
                Times in {{ label() }}
            </li>
            @if (when(); as when) {
                <li [class]="chosen">
                    <svg lucideCalendar aria-hidden="true" [class]="chosenIcon"></svg>
                    {{ when }}
                </li>
            }
        </ul>
    `,
})
export class MeetingSummary {
    protected readonly person = "flex items-center gap-3";
    protected readonly avatar = "size-10";
    protected readonly personText = "flex min-w-0 flex-col";
    protected readonly name = "font-medium";
    protected readonly meta = "text-xs text-palette-accent/85";
    protected readonly facts =
        "flex flex-col gap-2 text-sm text-palette-accent/85";
    protected readonly fact = "flex items-center gap-2";
    protected readonly icon = "size-icon shrink-0";
    protected readonly chosen =
        "flex items-start gap-2 font-medium text-palette-contrast";
    protected readonly chosenIcon = "mt-0.5 size-icon shrink-0";
    readonly date = input.required<PlainDate | null>();
    readonly slot = input.required<Slot | null>();
    readonly zone = input.required<string>();

    protected readonly host = HOST;
    protected readonly label = computed(
        () =>
            TIME_ZONES.find((z) => z.id === this.zone())?.label ?? this.zone(),
    );
    protected readonly when = computed(() => {
        const slot = this.slot();
        const date = this.date();
        return slot
            ? whenIn(slot, this.zone())
            : date
              ? formatDate(date)
              : null;
    });
}
