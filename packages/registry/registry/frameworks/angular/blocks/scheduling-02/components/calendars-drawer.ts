import { NgTemplateOutlet } from "@angular/common";
import {
    Component,
    contentChild,
    ElementRef,
    input,
    linkedSignal,
    output,
    TemplateRef,
    viewChild,
} from "@angular/core";
import { LucidePanelRightOpen } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { DRAWER } from "#/ui/drawer";

type Side = "left" | "right";

// The inline end, as Drawer's physical side: the right in a left-to-right
// page, the left in a right-to-left one.
const inlineEnd = (element: Element | null | undefined): Side =>
    element && getComputedStyle(element).direction === "rtl" ? "left" : "right";

// Narrow, the side panel goes behind this button: a drawer from the inline
// end holding the same panel (the month, the team's calendars), the
// consumer's `<ng-template>` (React's children), created when it opens.
// Controlled (`open`, `(openChange)`), so picking a date can close it. A
// component that renders the trigger and the drawer (`contents`).
@Component({
    selector: "[fuiCalendarsDrawer]",
    imports: [LucidePanelRightOpen, CLICKABLE, DRAWER, NgTemplateOutlet],
    host: { class: "contents" },
    template: `
        <ng-container fuiDrawerRoot [swipeDirection]="side()" [open]="open()" (openChange)="openChange.emit($event)">
            <button #trigger fuiDrawerTrigger fuiClickableButton variant="outline">
                <svg lucidePanelRightOpen [class]="mirror"></svg>
                Calendars
            </button>
            <ng-template fuiDrawerPortal>
                <div fuiDrawerBackdrop></div>
                <div fuiDrawerViewport [side]="side()">
                    <div fuiDrawerPopup [side]="side()">
                        <div fuiDrawerContent>
                            <div fuiDrawerHeader>
                                <h2 fuiDrawerTitle>Calendars</h2>
                                <p fuiDrawerDescription>Go to a date, and pick the calendars shown.</p>
                            </div>
                            <div fuiDrawerBody>
                                <ng-container [ngTemplateOutlet]="body() ?? null" />
                            </div>
                            <div fuiDrawerFooter>
                                <button fuiDrawerClose variant="outline" size="md">Done</button>
                            </div>
                        </div>
                    </div>
                </div>
            </ng-template>
        </ng-container>
    `,
})
export class CalendarsDrawer {
    readonly open = input.required<boolean>();
    readonly openChange = output<boolean>();
    protected readonly mirror = "rtl:-scale-x-100";
    protected readonly body = contentChild(TemplateRef, {
        descendants: false,
    });
    private readonly trigger = viewChild.required("trigger", {
        read: ElementRef,
    });

    // Opening reads the reading direction off the mounted trigger, before
    // the drawer renders: the popup mounts on its side from the first
    // frame. Closing keeps it, while the drawer leaves.
    protected readonly side = linkedSignal<boolean, Side>({
        source: this.open,
        computation: (open, previous) =>
            open
                ? inlineEnd(this.trigger().nativeElement as Element)
                : (previous?.value ?? "right"),
    });
}
