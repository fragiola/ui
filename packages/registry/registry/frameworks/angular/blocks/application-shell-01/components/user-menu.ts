import { Component, output } from "@angular/core";
import {
    LucideChevronsUpDown,
    LucideCircleCheck,
    LucideLogOut,
    LucideSettings,
    LucideSparkles,
} from "@lucide/angular";
import { USER } from "#/blocks/application-shell-01/data";
import { AVATAR } from "#/ui/avatar";
import { DROPDOWN_MENU } from "#/ui/dropdown-menu";
import { SIDEBAR } from "#/ui/sidebar";
import { injectToastManager, type ToastData } from "#/ui/toast";

// The signed-in user at the foot of the column: a menu button with the
// avatar, name and email (the avatar alone in icon mode) that opens the
// account's menu beside the column. Settings goes to its page (`settings`,
// React's `onSettings`); the plan and sign-out are the app's to wire, a
// toast says what would happen.
@Component({
    selector: "[fuiUserMenu]",
    imports: [
        AVATAR,
        DROPDOWN_MENU,
        LucideChevronsUpDown,
        LucideLogOut,
        LucideSettings,
        LucideSparkles,
        SIDEBAR,
    ],
    host: { class: "contents" },
    template: `
        <ul fuiSidebarMenu>
            <li fuiSidebarMenuItem>
                <ng-container fuiDropdownMenuRoot>
                    <button fuiDropdownMenuTrigger fuiSidebarMenuButton size="lg" [attr.aria-label]="user.name + ', account menu'">
                        <span fuiAvatarRoot [class]="avatar">
                            <span fuiAvatarFallback>{{ user.initials }}</span>
                        </span>
                        <span [class]="identity">
                            <span [class]="name">{{ user.name }}</span>
                            <span [class]="email">{{ user.email }}</span>
                        </span>
                        <svg lucideChevronsUpDown [class]="chevron"></svg>
                    </button>
                    <ng-template fuiDropdownMenuContent side="inline-end" align="end">
                        <div fuiDropdownMenuGroup>
                            <div fuiDropdownMenuLabel>{{ user.email }}</div>
                            <div fuiDropdownMenuItem (click)="upgrade()"><svg lucideSparkles></svg>Upgrade plan</div>
                            <div fuiDropdownMenuItem (click)="settings.emit()"><svg lucideSettings></svg>Settings</div>
                        </div>
                        <div fuiDropdownMenuSeparator></div>
                        <div fuiDropdownMenuItem (click)="logOut()"><svg lucideLogOut></svg>Log out</div>
                    </ng-template>
                </ng-container>
            </li>
        </ul>
    `,
})
export class UserMenu {
    readonly settings = output();
    private readonly toasts = injectToastManager<ToastData>();
    protected readonly user = USER;
    protected readonly avatar = "size-8";
    protected readonly identity = "flex min-w-0 flex-col leading-tight";
    protected readonly name = "truncate font-medium text-palette-contrast";
    protected readonly email = "truncate text-xs";
    protected readonly chevron = "ms-auto";

    protected upgrade(): void {
        this.toasts.add({
            title: "Upgrade requested",
            description: "We will email you the plans.",
            data: { icon: LucideSparkles, palette: "palette-green" },
        });
    }

    protected logOut(): void {
        this.toasts.add({
            title: "Signed out",
            description: `${USER.email} is signed out on this device.`,
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }
}
