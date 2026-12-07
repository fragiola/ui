import { Component } from "@angular/core";
import { CLICKABLE } from "#/components/atoms/clickable";
import { Input } from "#/components/atoms/fields";
import { DIALOG } from "#/components/ui/dialog";
import { FIELD } from "#/components/ui/field";

// Two dialogs an app would have, in the default look: a form that edits a
// profile, and terms whose body scrolls while the header and footer stay.
// The content travels through a portal and inherits the floor's palette
// from the owning subtree; the fields carry no palette class and the
// primary action carries palette-neutral.
@Component({
    selector: "example-dialog",
    imports: [CLICKABLE, DIALOG, FIELD, Input],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex flex-wrap items-center gap-4 bg-palette-base text-palette-contrast">
            <ng-container fuiDialogRoot>
                <button fuiDialogTrigger fuiClickableButton variant="outline">Edit profile</button>
                <ng-template fuiDialogPortal>
                    <div fuiDialogBackdrop></div>
                    <div fuiDialogContent>
                        <div fuiDialogHeader>
                            <h2 fuiDialogTitle>Edit profile</h2>
                            <p fuiDialogDescription>
                                Make changes to your profile here. Click save when you are done.
                            </p>
                        </div>
                        <div fuiDialogBody>
                            <div fuiFieldRoot>
                                <label fuiFieldLabel>Name</label>
                                <div fuiFieldRow>
                                    <div fuiFieldBody>
                                        <input fuiInput defaultValue="Ada Lovelace" />
                                    </div>
                                </div>
                            </div>
                            <div fuiFieldRoot>
                                <label fuiFieldLabel>Username</label>
                                <div fuiFieldRow>
                                    <div fuiFieldBody>
                                        <input fuiInput defaultValue="@ada" />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div fuiDialogFooter>
                            <button fuiDialogClose variant="outline" size="md">Cancel</button>
                            <button fuiClickableButton class="palette-neutral">Save</button>
                        </div>
                    </div>
                </ng-template>
            </ng-container>

            <ng-container fuiDialogRoot>
                <button fuiDialogTrigger fuiClickableButton variant="outline">Terms</button>
                <ng-template fuiDialogPortal>
                    <div fuiDialogBackdrop></div>
                    <div fuiDialogContent>
                        <div fuiDialogHeader>
                            <h2 fuiDialogTitle>Terms of service</h2>
                            <p fuiDialogDescription>Please read the full terms before continuing.</p>
                        </div>
                        <div fuiDialogBody class="max-h-60">
                            @for (n of sections; track n) {
                                <p class="text-sm text-palette-accent/85">
                                    Section {{ n }}: Fragiola is a copy-paste component library built on Base UI
                                    primitives and Tailwind v4. The palette contract is six roles; the number of
                                    palettes is free.
                                </p>
                            }
                        </div>
                        <div fuiDialogFooter>
                            <button fuiDialogClose variant="outline" size="md">Close</button>
                        </div>
                    </div>
                </ng-template>
            </ng-container>
        </div>
    `,
})
export default class DialogExample {
    protected readonly sections = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
}
