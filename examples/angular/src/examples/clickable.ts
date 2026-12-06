import { Component } from "@angular/core";
import { LucidePencil, LucidePlus, LucideTrash2 } from "@lucide/angular";
import { CLICKABLE } from "#/components/atoms/clickable";
import { TEXT } from "#/components/atoms/text";

// The chromatic palettes. Literal here because examples are published source
// (the code panel shows this file verbatim, with a copy button); an import of
// site chrome would break for whoever copies it.
const CHROMATIC = [
    "blue",
    "purple",
    "green",
    "orange",
    "rose",
    "danger",
] as const;

// A settings card's actions, in the default look: the primary action is a
// solid button in palette-neutral (the default action palette), the
// secondary one an outline button and the quiet ones ghost and icon buttons,
// which take the floor's palette. Then the size and the disabled state, and
// last the same solid button in each chromatic palette: the colour is the
// palette class on the button, there is no colour variant.
@Component({
    selector: "example-clickable",
    imports: [CLICKABLE, TEXT, LucidePencil, LucidePlus, LucideTrash2],
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex flex-col gap-4">
                <div class="flex flex-col gap-1">
                    <h3 fuiTextHeading>Workspace</h3>
                    <p fuiTextParagraph class="text-palette-accent/85">
                        Changes apply to every member of the workspace.
                    </p>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <button fuiClickableButton class="palette-neutral">Save changes</button>
                    <button fuiClickableButton variant="outline">Cancel</button>
                    <button fuiClickableButton variant="ghost"><svg lucidePlus></svg>Invite</button>
                    <button fuiClickableButton variant="icon" shape="square" aria-label="Rename workspace">
                        <svg lucidePencil></svg>
                    </button>
                    <button
                        fuiClickableButton
                        class="palette-danger"
                        variant="icon"
                        shape="square"
                        aria-label="Delete workspace"
                    >
                        <svg lucideTrash2></svg>
                    </button>
                </div>
            </div>

            <!-- sm sits in dense rows (a toolbar, a table cell); md is h-control, the height of a field -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">size</span>
                <div class="flex flex-wrap items-center gap-2">
                    <button fuiClickableButton class="palette-neutral" size="sm">Small</button>
                    <button fuiClickableButton class="palette-neutral">Medium</button>
                </div>
            </div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">disabled</span>
                <div class="flex flex-wrap items-center gap-2">
                    <button fuiClickableButton class="palette-neutral" disabled>Save changes</button>
                    <button fuiClickableButton variant="outline" disabled>Cancel</button>
                </div>
            </div>

            <!-- the same button, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-center gap-2">
                    @for (palette of chromatic; track palette) {
                        <button fuiClickableButton [class]="'palette-' + palette">{{ palette }}</button>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class ClickableExample {
    protected readonly chromatic = CHROMATIC;
}
