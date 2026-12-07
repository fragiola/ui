import { Component } from "@angular/core";
import { TEXT } from "#/components/atoms/text";
import { CLIPBOARD } from "#/components/ui/clipboard";

// The surface-tier palettes: the neutral surface with one chromatic ring, so
// only the focus ring and the copied check take colour. Literal here because
// examples are published source (the code panel shows this file verbatim,
// with a copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

// An API key and an install command in the default look:
// fuiClipboardTemplateSimple shows the value read-only beside a copy button;
// a press copies it, the button's icon becomes a `ring` check for a while,
// and "Copied to clipboard" is announced to a screen reader without the
// focus moving. Then a share button composed from the parts: its content
// follows the Trigger's state, so its visible text, "Copy link" and then
// "Copied", is also its accessible name (no `aria-label`; the Indicator's
// icon is hidden from assistive technology), and last the same clipboard
// in each surface-ring palette.
@Component({
    selector: "example-clipboard",
    imports: [CLIPBOARD, TEXT],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-md flex-col gap-4">
                <div class="flex flex-col gap-2">
                    <label fuiTextLabel for="api-key">API key</label>
                    <div fuiClipboardTemplateSimple value="sk_live_51HxFragiolaExampleKey" id="api-key" aria-label="API key"></div>
                </div>
                <div class="flex flex-col gap-2">
                    <span class="text-sm font-medium">Install</span>
                    <div fuiClipboardTemplateSimple value="npx shadcn&#64;latest add &#64;fragiola/clipboard" aria-label="Install command"></div>
                </div>
                <div fuiClipboardRoot value="https://fragiola.com/ui" announcement="Link copied">
                    <button fuiClipboardTrigger #trigger="fuiClipboardTrigger" class="aspect-auto px-3"><span fuiClipboardIndicator></span>{{ trigger.state().copied ? "Copied" : "Copy link" }}</button>
                </div>
            </div>

            <!-- the same clipboard, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    @for (palette of surfaceRing; track palette) {
                        <div
                            fuiClipboardTemplateSimple
                            [value]="palette"
                            [aria-label]="'Palette name, ' + palette"
                            [class]="'palette-' + palette + ' w-48'"
                        ></div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class ClipboardExample {
    protected readonly surfaceRing = SURFACE_RING;
}
