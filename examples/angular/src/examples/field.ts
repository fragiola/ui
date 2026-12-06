import { Component } from "@angular/core";
import { CLICKABLE } from "#/components/atoms/clickable";
import { Input } from "#/components/atoms/fields";
import { FIELD } from "#/components/ui/field";

// The surface-tier palettes: each is the neutral surface with one chromatic
// ring, so a field wearing one reads neutral and shows its colour only on
// focus. Literal here because examples are published source (the code panel
// shows this file verbatim, with a copy button).
const SURFACE_RING = [
    "surface-blue",
    "surface-purple",
    "surface-green",
    "surface-orange",
    "surface-rose",
] as const;

// A profile form in the default look: the fields carry no palette class and
// take the floor's; the box (stroke, height, focus ring) lives on the field
// row, never on the input. Then the states a form needs, invalid and
// disabled, and last the same field in each surface-ring palette (focus one
// to see its ring).
@Component({
    selector: "example-field",
    imports: [CLICKABLE, FIELD, Input],
    template: `
        <div class="not-prose palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <form class="flex max-w-sm flex-col gap-4" (submit)="$event.preventDefault()">
                <div fuiFieldRoot>
                    <label fuiFieldLabel>Name</label>
                    <div fuiFieldRow>
                        <div fuiFieldBody>
                            <input fuiInput defaultValue="Ada Lovelace" />
                        </div>
                    </div>
                </div>

                <div fuiFieldRoot>
                    <label fuiFieldLabel>Email</label>
                    <div fuiFieldRow>
                        <div fuiFieldBody>
                            <input fuiInput type="email" placeholder="ada&#64;example.com" />
                        </div>
                    </div>
                    <p fuiFieldDescription>We send receipts to this address.</p>
                </div>

                <button fuiClickableButton type="submit" class="palette-neutral self-start">Save profile</button>
            </form>

            <!-- Invalid arrives by palette inheritance: Fragiola Primitives
                 emits data-invalid on the field root, and danger.css registers
                 [data-invalid] as a palette-danger applier, so the whole
                 field turns danger with no extra class. -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div class="flex flex-wrap items-start gap-4">
                    <div fuiFieldRoot invalid class="w-56">
                        <label fuiFieldLabel>Username</label>
                        <div fuiFieldRow>
                            <div fuiFieldBody>
                                <input fuiInput defaultValue="admin" />
                            </div>
                        </div>
                        <span *fuiFieldError="true">This username is taken.</span>
                    </div>

                    <div fuiFieldRoot disabled class="w-56">
                        <label fuiFieldLabel>Workspace ID</label>
                        <div fuiFieldRow>
                            <div fuiFieldBody>
                                <input fuiInput defaultValue="ws_8f2k41" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- the same field, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-start gap-4">
                    @for (palette of surfaceRing; track palette) {
                        <div fuiFieldRoot [class]="'palette-' + palette + ' w-40'">
                            <div fuiFieldRow>
                                <div fuiFieldBody>
                                    <input fuiInput [attr.aria-label]="palette" [placeholder]="palette" />
                                </div>
                            </div>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class FieldExample {
    protected readonly surfaceRing = SURFACE_RING;
}
