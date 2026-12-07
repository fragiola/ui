import { Component } from "@angular/core";
import { LucideCircleAlert, LucideInfo } from "@lucide/angular";
import { CLICKABLE } from "#/components/atoms/clickable";
import { ALERT } from "#/components/ui/alert";

// The chromatic palettes. Literal here because examples are published source
// (the code panel shows this file verbatim, with a copy button).
const CHROMATIC = [
    "blue",
    "purple",
    "green",
    "orange",
    "rose",
    "danger",
] as const;

// A workspace's settings page, in the default look: a notice that the trial
// is ending, with its actions, and a plain one-line note without an icon.
// An alert is the control box: a line stroke on the floor, its text in
// accent. Last, the same alert in each chromatic palette: the colour is the
// palette class on the Root (a red stroke with red text under
// palette-danger, never a red block), there is no colour variant.
@Component({
    selector: "example-alert",
    imports: [ALERT, CLICKABLE, LucideCircleAlert, LucideInfo],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-xl flex-col gap-4">
                <div fuiAlertRoot>
                    <span fuiAlertIcon>
                        <svg lucideInfo></svg>
                    </span>
                    <div fuiAlertTitle>Your trial ends in 3 days</div>
                    <div fuiAlertDescription>
                        Add a payment method to keep your projects, members and
                        history after December 1.
                    </div>
                    <div fuiAlertActions>
                        <button fuiClickableButton size="sm" class="palette-neutral">Add payment method</button>
                        <button fuiClickableButton size="sm" variant="ghost">Compare plans</button>
                    </div>
                </div>

                <div fuiAlertRoot>
                    <div fuiAlertDescription>
                        Changes to these settings apply to every member of the
                        workspace.
                    </div>
                </div>
            </div>

            <!-- the same alert, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="grid max-w-xl gap-2 sm:grid-cols-2">
                    @for (palette of chromatic; track palette) {
                        <div fuiAlertRoot [class]="'palette-' + palette">
                            <span fuiAlertIcon>
                                <svg lucideCircleAlert></svg>
                            </span>
                            <div fuiAlertTitle>{{ palette }}</div>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class AlertExample {
    protected readonly chromatic = CHROMATIC;
}
