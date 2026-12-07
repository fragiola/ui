import { Component } from "@angular/core";
import { CLICKABLE } from "#/components/atoms/clickable";
import { DRAWER } from "#/components/ui/drawer";

// Three drawers an app would have, one per side, in the default look:
// notification settings from the inline-end edge, the navigation from the
// inline-start edge (under RTL both flip), and filters from the block-end
// edge with snap points. The drawer shares the layer family with the
// dialog: the panel, header, body and footer read the floor's palette, even
// through the portal.
@Component({
    selector: "example-drawer",
    imports: [CLICKABLE, DRAWER],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex flex-wrap items-center gap-4 bg-palette-base text-palette-contrast">
            <ng-container fuiDrawerRoot swipeDirection="right">
                <button fuiDrawerTrigger fuiClickableButton variant="outline">Notifications</button>
                <ng-template fuiDrawerPortal>
                    <div fuiDrawerBackdrop></div>
                    <div fuiDrawerViewport side="right">
                        <div fuiDrawerPopup side="right">
                            <div fuiDrawerHandle></div>
                            <div fuiDrawerContent>
                                <div fuiDrawerHeader>
                                    <h2 fuiDrawerTitle>Notifications</h2>
                                    <p fuiDrawerDescription>
                                        Choose what we email you about. Swipe to dismiss.
                                    </p>
                                </div>
                                <div fuiDrawerBody>
                                    <p class="text-sm text-palette-accent/85">
                                        Mentions and replies arrive at once; everything else comes as a daily
                                        digest.
                                    </p>
                                </div>
                                <div fuiDrawerFooter>
                                    <button fuiDrawerClose variant="outline" size="md">Cancel</button>
                                    <button fuiClickableButton class="palette-neutral">Save</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </ng-template>
            </ng-container>

            <ng-container fuiDrawerRoot swipeDirection="left">
                <button fuiDrawerTrigger fuiClickableButton variant="outline">Menu</button>
                <ng-template fuiDrawerPortal>
                    <div fuiDrawerBackdrop></div>
                    <div fuiDrawerViewport side="left">
                        <div fuiDrawerPopup side="left">
                            <div fuiDrawerHandle></div>
                            <div fuiDrawerContent>
                                <div fuiDrawerHeader>
                                    <h2 fuiDrawerTitle>Acme Inc.</h2>
                                    <p fuiDrawerDescription>Your workspace.</p>
                                </div>
                                <div fuiDrawerBody>
                                    <p class="text-sm text-palette-accent/85">
                                        Projects, members and billing live here on small screens.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </ng-template>
            </ng-container>

            <ng-container fuiDrawerRoot swipeDirection="down" [snapPoints]="[0.4, 0.8]">
                <button fuiDrawerTrigger fuiClickableButton variant="outline">Filters</button>
                <ng-template fuiDrawerPortal>
                    <div fuiDrawerBackdrop></div>
                    <div fuiDrawerViewport side="down">
                        <div fuiDrawerPopup side="down">
                            <div fuiDrawerHandle></div>
                            <div fuiDrawerContent>
                                <div fuiDrawerHeader>
                                    <h2 fuiDrawerTitle>Filters</h2>
                                    <p fuiDrawerDescription>
                                        Drag up to see every filter; it snaps at 40% and 80% of the screen.
                                    </p>
                                </div>
                                <div fuiDrawerBody>
                                    <p class="text-sm text-palette-accent/85">
                                        Status, owner and due date narrow the list of tasks.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </ng-template>
            </ng-container>
        </div>
    `,
})
export default class DrawerExample {}
