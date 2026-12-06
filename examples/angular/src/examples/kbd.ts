import { Component } from "@angular/core";
import { LucideSearch } from "@lucide/angular";
import { Input } from "#/components/atoms/fields";
import { FIELD } from "#/components/ui/field";
import { Kbd, KbdGroup } from "#/components/ui/kbd";

const SHORTCUTS = [
    { action: "Open the command palette", keys: ["⌘", "K"] },
    { action: "Create an issue", keys: ["C"] },
    { action: "Go to settings", keys: ["⌘", ","] },
    { action: "Move to the next issue", keys: ["Shift", "↓"] },
] as const;

// A project tool's keyboard hints, in the default look: a search field with
// its shortcut in the field's inset, a line of help text with a key in it,
// and the shortcuts list, each combination a KbdGroup. A key is the
// keyboard-hint type (text-xs, font-medium) on a cap: a line stroke around
// a soft adornment.
@Component({
    selector: "example-kbd",
    imports: [FIELD, Input, Kbd, KbdGroup, LucideSearch],
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-sm flex-col gap-4">
                <div fuiFieldRoot>
                    <div fuiFieldRow>
                        <div fuiFieldBody>
                            <div fuiFieldInset><svg lucideSearch></svg></div>
                            <input fuiInput aria-label="Search issues" placeholder="Search issues…" />
                            <div fuiFieldInset>
                                <kbd fuiKbdGroup><kbd fuiKbd>⌘</kbd><kbd fuiKbd>K</kbd></kbd>
                            </div>
                        </div>
                    </div>
                </div>

                <p class="text-sm text-palette-accent/85">
                    Press <kbd fuiKbd>Esc</kbd> to close the panel without saving.
                </p>
            </div>

            <dl class="flex max-w-sm flex-col divide-y divide-palette-line text-sm">
                @for (shortcut of shortcuts; track shortcut.action) {
                    <div class="flex items-center justify-between gap-4 py-2">
                        <dt>{{ shortcut.action }}</dt>
                        <dd>
                            <kbd fuiKbdGroup>
                                @for (key of shortcut.keys; track key) {
                                    <kbd fuiKbd>{{ key }}</kbd>
                                }
                            </kbd>
                        </dd>
                    </div>
                }
            </dl>
        </div>
    `,
})
export default class KbdExample {
    protected readonly shortcuts = SHORTCUTS;
}
