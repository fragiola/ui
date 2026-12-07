import { Component, signal } from "@angular/core";
import {
    LucideAlignCenter,
    LucideAlignLeft,
    LucideAlignRight,
    LucideBold,
    LucideItalic,
    LucideStrikethrough,
} from "@lucide/angular";
import { Toggle } from "#/components/ui/toggle";
import { ToggleGroup } from "#/components/ui/toggle-group";

// A paragraph's alignment, one pressed at most, and its text styles, any
// number pressed (`multiple`), in the default look. Each group is one tab
// stop: Tab enters it, the arrows move between its toggles (swapped in
// RTL), Space or Enter presses. Then the disabled and vertical groups.
@Component({
    selector: "example-toggle-group",
    imports: [
        Toggle,
        ToggleGroup,
        LucideAlignCenter,
        LucideAlignLeft,
        LucideAlignRight,
        LucideBold,
        LucideItalic,
        LucideStrikethrough,
    ],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex flex-wrap items-center gap-4">
                <div fuiToggleGroup aria-label="Alignment" [(value)]="align">
                    <button fuiToggle value="left" shape="square" aria-label="Align left">
                        <svg lucideAlignLeft></svg>
                    </button>
                    <button fuiToggle value="center" shape="square" aria-label="Align center">
                        <svg lucideAlignCenter></svg>
                    </button>
                    <button fuiToggle value="right" shape="square" aria-label="Align right">
                        <svg lucideAlignRight></svg>
                    </button>
                </div>
                <div fuiToggleGroup aria-label="Text style" multiple [defaultValue]="['bold']">
                    <button fuiToggle value="bold" shape="square" aria-label="Bold">
                        <svg lucideBold></svg>
                    </button>
                    <button fuiToggle value="italic" shape="square" aria-label="Italic">
                        <svg lucideItalic></svg>
                    </button>
                    <button fuiToggle value="strike" shape="square" aria-label="Strikethrough">
                        <svg lucideStrikethrough></svg>
                    </button>
                </div>
                <span class="text-sm text-palette-accent/85">Aligned {{ align()[0] ?? "nowhere" }}</span>
            </div>

            <!-- Row — a captioned row. The caption is a <span>, not a heading. -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div class="flex flex-wrap items-start gap-x-6 gap-y-3">
                    <div fuiToggleGroup aria-label="Plan" [defaultValue]="['monthly']" disabled>
                        <button fuiToggle value="monthly" variant="outline">Monthly</button>
                        <button fuiToggle value="yearly" variant="outline">Yearly</button>
                    </div>
                    <div fuiToggleGroup aria-label="Sort" orientation="vertical" [defaultValue]="['newest']">
                        <button fuiToggle value="newest">Newest</button>
                        <button fuiToggle value="oldest">Oldest</button>
                        <button fuiToggle value="popular">Popular</button>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class ToggleGroupExample {
    protected readonly align = signal<readonly string[]>(["left"]);
}
