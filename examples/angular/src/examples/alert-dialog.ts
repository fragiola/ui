import { Component } from "@angular/core";
import { CLICKABLE } from "#/components/atoms/clickable";
import { ALERT_DIALOG } from "#/components/ui/alert-dialog";

// Two confirmations an app would ask for, in the default look: deleting an
// account, whose confirm action carries palette-danger (a class, not a
// prop), and publishing a post, whose confirm action is the primary
// palette-neutral. The content travels through a portal and inherits the
// floor's palette from the owning subtree.
@Component({
    selector: "example-alert-dialog",
    imports: [CLICKABLE, ALERT_DIALOG],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex flex-wrap items-center gap-4 bg-palette-base text-palette-contrast">
            <ng-container fuiAlertDialogRoot>
                <button fuiAlertDialogTrigger fuiClickableButton variant="outline" class="palette-danger">
                    Delete account
                </button>
                <ng-template fuiAlertDialogPortal>
                    <div fuiAlertDialogBackdrop></div>
                    <div fuiAlertDialogContent>
                        <div fuiAlertDialogHeader>
                            <h2 fuiAlertDialogTitle>Are you absolutely sure?</h2>
                            <p fuiAlertDialogDescription>
                                This action cannot be undone. This will permanently delete your account and
                                remove your data from our servers.
                            </p>
                        </div>
                        <div fuiAlertDialogFooter>
                            <button fuiAlertDialogClose variant="outline" size="md">Cancel</button>
                            <button fuiClickableButton class="palette-danger">Delete</button>
                        </div>
                    </div>
                </ng-template>
            </ng-container>

            <ng-container fuiAlertDialogRoot>
                <button fuiAlertDialogTrigger fuiClickableButton variant="outline">Publish</button>
                <ng-template fuiAlertDialogPortal>
                    <div fuiAlertDialogBackdrop></div>
                    <div fuiAlertDialogContent>
                        <div fuiAlertDialogHeader>
                            <h2 fuiAlertDialogTitle>Publish now?</h2>
                            <p fuiAlertDialogDescription>
                                Once published, this post will be visible to everyone.
                            </p>
                        </div>
                        <div fuiAlertDialogFooter>
                            <button fuiAlertDialogClose variant="outline" size="md">Not now</button>
                            <button fuiClickableButton class="palette-neutral">Publish</button>
                        </div>
                    </div>
                </ng-template>
            </ng-container>
        </div>
    `,
})
export default class AlertDialogExample {}
