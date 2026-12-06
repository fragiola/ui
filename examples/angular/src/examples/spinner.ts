import { Component } from "@angular/core";
import { Badge } from "#/components/atoms/badge";
import { CLICKABLE } from "#/components/atoms/clickable";
import { Spinner } from "#/components/ui/spinner";

// An invoices page while it works, in the default look: a Save button that
// is saving (disabled, the spinner in the button's colour and icon size, the
// text saying what happens so the spinner is hidden from assistive
// technology), a sync badge, and a list that is loading, its spinner
// announced as a status. The spinner follows the motion axis: still at
// `none` and under prefers-reduced-motion, where the open circle alone says
// "loading". Then the icon sizes, set by a class.
@Component({
    selector: "example-spinner",
    imports: [Badge, CLICKABLE, Spinner],
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex flex-wrap items-center gap-3">
                <button fuiClickableButton class="palette-neutral" disabled>
                    <svg fuiSpinner aria-hidden="true"></svg>Saving…
                </button>
                <button fuiClickableButton variant="outline" disabled>
                    <svg fuiSpinner aria-hidden="true"></svg>Exporting
                </button>
                <span fuiBadge class="gap-1">
                    <svg fuiSpinner aria-hidden="true" class="size-icon-xs"></svg>Syncing
                </span>
            </div>

            <div class="flex items-center gap-2 text-sm text-palette-accent/85">
                <svg fuiSpinner aria-label="Loading invoices"></svg>Loading invoices
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">sizes</span>
                <div class="flex flex-wrap items-center gap-4">
                    <svg fuiSpinner class="size-icon-sm"></svg>
                    <svg fuiSpinner></svg>
                    <svg fuiSpinner class="size-icon-lg"></svg>
                </div>
            </div>
        </div>
    `,
})
export default class SpinnerExample {}
