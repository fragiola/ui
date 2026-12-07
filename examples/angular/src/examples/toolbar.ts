import { Component } from "@angular/core";
import {
    LucideAlignCenter,
    LucideAlignLeft,
    LucideBold,
    LucideItalic,
    LucideRedo2,
    LucideUndo2,
} from "@lucide/angular";
import { FIELD } from "#/components/ui/field";
import { ToggleGroup } from "#/components/ui/toggle-group";
import { TOOLBAR } from "#/components/ui/toolbar";

// An editor's toolbar in the default look: one tab stop for the whole row,
// the arrows moving between its tools (swapped in RTL). Undo and redo are
// buttons; bold and italic are toolbar toggles (pressed is `current`); the
// alignment is a ToggleGroup of them; the font size is a bare input in a
// field box; the help is a link. Separators split the groups.
@Component({
    selector: "example-toolbar",
    imports: [
        FIELD,
        ToggleGroup,
        TOOLBAR,
        LucideAlignCenter,
        LucideAlignLeft,
        LucideBold,
        LucideItalic,
        LucideRedo2,
        LucideUndo2,
    ],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiToolbarRoot aria-label="Formatting">
                <div fuiToolbarGroup aria-label="History">
                    <button fuiToolbarButton aria-label="Undo">
                        <svg lucideUndo2></svg>
                    </button>
                    <button fuiToolbarButton aria-label="Redo" disabled>
                        <svg lucideRedo2></svg>
                    </button>
                </div>
                <div fuiToolbarSeparator></div>
                <div fuiToolbarGroup aria-label="Style">
                    <button fuiToolbarToggle aria-label="Bold" shape="square" defaultPressed>
                        <svg lucideBold></svg>
                    </button>
                    <button fuiToolbarToggle aria-label="Italic" shape="square">
                        <svg lucideItalic></svg>
                    </button>
                </div>
                <div fuiToolbarSeparator></div>
                <div fuiToggleGroup aria-label="Alignment" [defaultValue]="['left']">
                    <button fuiToolbarToggle value="left" aria-label="Align left" shape="square">
                        <svg lucideAlignLeft></svg>
                    </button>
                    <button fuiToolbarToggle value="center" aria-label="Align center" shape="square">
                        <svg lucideAlignCenter></svg>
                    </button>
                </div>
                <div fuiToolbarSeparator></div>
                <div fuiFieldRow class="w-16">
                    <div fuiFieldBody class="min-h-8">
                        <input fuiToolbarInput aria-label="Font size" value="14" inputmode="numeric" />
                    </div>
                </div>
                <div fuiToolbarSeparator></div>
                <a fuiToolbarLink href="#formatting-help">Help</a>
            </div>
        </div>
    `,
})
export default class ToolbarExample {}
