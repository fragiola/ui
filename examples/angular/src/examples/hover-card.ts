import { Component } from "@angular/core";
import { LucideCalendarDays } from "@lucide/angular";
import { TEXT } from "#/components/atoms/text";
import { HOVER_CARD } from "#/components/ui/hover-card";

// A byline whose author is a link: hovering it, or reaching it with Tab,
// shows a preview of the profile after a short delay. The card stays open
// while the pointer is over it, so its own link can be followed; it never
// takes the focus. The link wears Text.Link on the trigger's own element.
//
// The avatar is Avatar's markup (Root and Fallback, React's classes) until
// Avatar is ported to Angular.
@Component({
    selector: "example-hover-card",
    imports: [HOVER_CARD, LucideCalendarDays, TEXT],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex flex-col gap-2 bg-palette-base text-palette-contrast">
            <p fuiTextParagraph>
                Notes on the Analytical Engine, translated and annotated by
                <ng-container fuiHoverCardRoot
                    ><a fuiHoverCardTrigger fuiTextLink href="#ada">&#64;ada</a
                    ><ng-template fuiHoverCardContent align="start">
                        <div class="flex gap-3">
                            <span data-slot="avatar" class="relative flex size-10 shrink-0 overflow-hidden rounded-full">
                                <span
                                    data-slot="avatar-fallback"
                                    class="absolute inset-0 flex size-full items-center justify-center rounded-full bg-palette-soft text-sm font-medium text-palette-contrast"
                                    >AL</span
                                >
                            </span>
                            <div class="flex flex-col gap-1">
                                <strong fuiTextStrong>Ada Lovelace</strong>
                                <p class="text-sm text-palette-accent/85">
                                    Mathematician and writer. The first to publish an algorithm for a machine.
                                </p>
                                <span class="mt-1 flex items-center gap-1.5 text-xs text-palette-accent/85">
                                    <svg lucideCalendarDays class="size-icon-sm"></svg>
                                    Joined December 1842
                                </span>
                                <a fuiTextLink href="#ada-profile" class="mt-1 w-fit text-xs">View profile</a>
                            </div>
                        </div>
                    </ng-template></ng-container
                >.
            </p>
        </div>
    `,
})
export default class HoverCardExample {}
