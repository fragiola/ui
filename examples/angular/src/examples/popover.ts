import { Component } from "@angular/core";
import { CLICKABLE } from "#/components/atoms/clickable";
import { Input } from "#/components/atoms/fields";
import { FIELD } from "#/components/ui/field";
import { POPOVER } from "#/components/ui/popover";

// Two popovers an app would have, in the default look: a small form that
// edits a value in place, and a note with no close button (it closes on an
// outside click or Escape). The content travels through a portal and
// inherits the floor's palette from the owning subtree; the fields carry no
// palette class and the primary action carries palette-neutral.
@Component({
    selector: "example-popover",
    imports: [CLICKABLE, FIELD, Input, POPOVER],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex flex-wrap items-start gap-4 bg-palette-base text-palette-contrast">
            <ng-container fuiPopoverRoot>
                <button fuiPopoverTrigger fuiClickableButton variant="outline">Set dimensions</button>
                <ng-template fuiPopoverContent align="start" [sideOffset]="4">
                    <div class="flex flex-col gap-3 p-4">
                        <div class="flex flex-col gap-1">
                            <h2 fuiPopoverTitle>Dimensions</h2>
                            <p fuiPopoverDescription>Set the size of the canvas.</p>
                        </div>
                        <div fuiFieldRoot>
                            <label fuiFieldLabel>Width</label>
                            <div fuiFieldRow>
                                <div fuiFieldBody>
                                    <input fuiInput defaultValue="1280" />
                                </div>
                                <div fuiFieldAddon side="inline-end">px</div>
                            </div>
                        </div>
                        <div fuiFieldRoot>
                            <label fuiFieldLabel>Height</label>
                            <div fuiFieldRow>
                                <div fuiFieldBody>
                                    <input fuiInput defaultValue="720" />
                                </div>
                                <div fuiFieldAddon side="inline-end">px</div>
                            </div>
                        </div>
                        <div class="flex justify-end gap-2">
                            <button fuiPopoverClose variant="outline" size="sm">Cancel</button>
                            <button fuiClickableButton class="palette-neutral" size="sm">Apply</button>
                        </div>
                    </div>
                </ng-template>
            </ng-container>

            <ng-container fuiPopoverRoot>
                <button fuiPopoverTrigger fuiClickableButton variant="ghost">What is a seat?</button>
                <ng-template fuiPopoverContent [showClose]="false" align="start">
                    <div class="flex max-w-64 flex-col gap-2 p-4">
                        <h2 fuiPopoverTitle>Seats</h2>
                        <p fuiPopoverDescription>
                            One seat per member who can sign in. Guests and viewers are free.
                        </p>
                    </div>
                </ng-template>
            </ng-container>
        </div>
    `,
})
export default class PopoverExample {}
