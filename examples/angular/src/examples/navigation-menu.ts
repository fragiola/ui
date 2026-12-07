import { Component } from "@angular/core";
import { NAVIGATION_MENU } from "#/components/ui/navigation-menu";

// A product site's top navigation in the default look: the menu carries no
// palette class, so its triggers, links and popup read their roles from the
// floor. The popup morphs, its viewport resizing between the items; the last
// item is a plain link.
@Component({
    selector: "example-navigation-menu",
    imports: [NAVIGATION_MENU],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex flex-col gap-6 bg-palette-base text-palette-contrast">
            <nav fuiNavigationMenuRoot>
                <ul fuiNavigationMenuList>
                    <li fuiNavigationMenuItem>
                        <button fuiNavigationMenuTrigger>Product</button>
                        <ng-template fuiNavigationMenuContent>
                            <ul class="grid grid-cols-2 gap-2 p-1">
                                <li>
                                    <a fuiNavigationMenuLink href="#">Analytics</a>
                                    <p class="text-xs text-palette-accent/85">Dashboards for every team.</p>
                                </li>
                                <li>
                                    <a fuiNavigationMenuLink href="#">Automations</a>
                                    <p class="text-xs text-palette-accent/85">Run workflows on a schedule.</p>
                                </li>
                                <li>
                                    <a fuiNavigationMenuLink href="#">Integrations</a>
                                    <p class="text-xs text-palette-accent/85">Connect the tools you use.</p>
                                </li>
                                <li>
                                    <a fuiNavigationMenuLink href="#">Security</a>
                                    <p class="text-xs text-palette-accent/85">SSO, audit logs and roles.</p>
                                </li>
                            </ul>
                        </ng-template>
                    </li>

                    <li fuiNavigationMenuItem>
                        <button fuiNavigationMenuTrigger>Resources</button>
                        <ng-template fuiNavigationMenuContent>
                            <ul class="grid grid-cols-1 gap-2 p-1">
                                <li>
                                    <a fuiNavigationMenuLink href="#">Documentation</a>
                                    <p class="text-xs text-palette-accent/85">Guides and API reference.</p>
                                </li>
                                <li>
                                    <a fuiNavigationMenuLink href="#">Changelog</a>
                                    <p class="text-xs text-palette-accent/85">What shipped this month.</p>
                                </li>
                            </ul>
                        </ng-template>
                    </li>

                    <li fuiNavigationMenuItem>
                        <a fuiNavigationMenuLink href="#">Pricing</a>
                    </li>
                </ul>

                <ng-template fuiNavigationMenuPortal>
                    <div fuiNavigationMenuPositioner side="bottom" align="start">
                        <div fuiNavigationMenuPopup>
                            <div fuiNavigationMenuViewport></div>
                            <div fuiNavigationMenuArrow></div>
                        </div>
                    </div>
                </ng-template>
            </nav>
        </div>
    `,
})
export default class NavigationMenuExample {}
