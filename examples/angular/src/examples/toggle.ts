import { Component } from "@angular/core";
import {
    LucideBold,
    LucideItalic,
    LucidePin,
    LucideUnderline,
} from "@lucide/angular";
import { Toggle } from "#/components/ui/toggle";

// The surface-tier palettes: the neutral surface with one chromatic ring.
// Literal here because examples are published source (the code panel shows
// this file verbatim, with a copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

// A note's formatting in the default look: icon toggles named by their
// `aria-label`, and an outline toggle with its text. A pressed toggle is
// `current` (soft, contrast text, medium weight), like the current tab; it
// carries no palette class. Then the disabled state, and last the same
// toggle in each surface-ring palette: only the focus ring changes.
@Component({
    selector: "example-toggle",
    imports: [Toggle, LucideBold, LucideItalic, LucidePin, LucideUnderline],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex flex-wrap items-center gap-3">
                <div class="flex items-center gap-1">
                    <button fuiToggle shape="square" aria-label="Bold" defaultPressed>
                        <svg lucideBold></svg>
                    </button>
                    <button fuiToggle shape="square" aria-label="Italic">
                        <svg lucideItalic></svg>
                    </button>
                    <button fuiToggle shape="square" aria-label="Underline">
                        <svg lucideUnderline></svg>
                    </button>
                </div>
                <button fuiToggle variant="outline">
                    <svg lucidePin></svg>
                    Pin note
                </button>
            </div>

            <!-- Row — a captioned row. The caption is a <span>, not a heading. -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div class="flex flex-wrap items-center gap-x-3 gap-y-3">
                    <button fuiToggle shape="square" aria-label="Bold, disabled" disabled>
                        <svg lucideBold></svg>
                    </button>
                    <button fuiToggle variant="outline" defaultPressed disabled>Pinned</button>
                </div>
            </div>

            <!-- the same toggle, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-center gap-x-3 gap-y-3">
                    @for (palette of surfaceRing; track palette) {
                        <button fuiToggle variant="outline" defaultPressed [class]="'palette-' + palette">Pinned</button>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class ToggleExample {
    protected readonly surfaceRing = SURFACE_RING;
}
