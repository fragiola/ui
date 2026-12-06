import { Component } from "@angular/core";
import {
    LucideChevronDown,
    LucideChevronLeft,
    LucideChevronRight,
    LucideTextAlignCenter,
    LucideTextAlignEnd,
    LucideTextAlignStart,
} from "@lucide/angular";
import { CLICKABLE } from "#/components/atoms/clickable";
import { BUTTON_GROUP } from "#/components/ui/button-group";

// A calendar's header, in the default look: Previous, Today and Next joined
// into one outline group, their strokes shared; a split button, a solid
// primary action and its menu trigger separated by a rule; and the same
// group in a column. Each button stays its own tab stop and keeps its own
// focus ring; a focused one rises above its neighbours. The join is
// logical: under dir="rtl" the row, its rounded ends and the chevrons'
// order mirror (the last row). Then one row of palettes: the colour is the
// palette class on each button.
@Component({
    selector: "example-button-group",
    imports: [
        BUTTON_GROUP,
        CLICKABLE,
        LucideChevronDown,
        LucideChevronLeft,
        LucideChevronRight,
        LucideTextAlignCenter,
        LucideTextAlignEnd,
        LucideTextAlignStart,
    ],
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex flex-wrap items-center gap-4">
                <div fuiButtonGroupRoot aria-label="Month">
                    <button fuiClickableButton variant="outline" shape="square" aria-label="Previous month">
                        <svg lucideChevronLeft class="rtl:rotate-180"></svg>
                    </button>
                    <button fuiClickableButton variant="outline">Today</button>
                    <button fuiClickableButton variant="outline" shape="square" aria-label="Next month">
                        <svg lucideChevronRight class="rtl:rotate-180"></svg>
                    </button>
                </div>

                <div fuiButtonGroupRoot aria-label="Publish">
                    <button fuiClickableButton class="palette-neutral">Publish</button>
                    <div fuiButtonGroupSeparator></div>
                    <button fuiClickableButton class="palette-neutral" shape="square" aria-label="More publish options">
                        <svg lucideChevronDown></svg>
                    </button>
                </div>
            </div>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">vertical</span>
                <div class="flex flex-wrap items-center gap-2">
                    <div fuiButtonGroupRoot orientation="vertical" aria-label="Align">
                        <button fuiClickableButton variant="outline" shape="square" aria-label="Align start">
                            <svg lucideTextAlignStart></svg>
                        </button>
                        <button fuiClickableButton variant="outline" shape="square" aria-label="Align center">
                            <svg lucideTextAlignCenter></svg>
                        </button>
                        <button fuiClickableButton variant="outline" shape="square" aria-label="Align end">
                            <svg lucideTextAlignEnd></svg>
                        </button>
                    </div>
                </div>
            </div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">dir="rtl"</span>
                <div class="flex flex-wrap items-center gap-2">
                    <div dir="rtl">
                        <div fuiButtonGroupRoot aria-label="Month">
                            <button fuiClickableButton variant="outline" shape="square" aria-label="Previous month">
                                <svg lucideChevronLeft class="rtl:rotate-180"></svg>
                            </button>
                            <button fuiClickableButton variant="outline">Today</button>
                            <button fuiClickableButton variant="outline" shape="square" aria-label="Next month">
                                <svg lucideChevronRight class="rtl:rotate-180"></svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- the same group, only its buttons' palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-center gap-2">
                    @for (palette of palettes; track palette) {
                        <div fuiButtonGroupRoot [attr.aria-label]="palette">
                            <button fuiClickableButton [class]="'palette-' + palette">{{ palette }}</button>
                            <div fuiButtonGroupSeparator></div>
                            <button
                                fuiClickableButton
                                [class]="'palette-' + palette"
                                shape="square"
                                [attr.aria-label]="'More ' + palette + ' options'"
                            >
                                <svg lucideChevronDown></svg>
                            </button>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class ButtonGroupExample {
    protected readonly palettes = [
        "neutral",
        "blue",
        "green",
        "danger",
    ] as const;
}
