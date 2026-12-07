import { Component, output } from "@angular/core";
import { LucideCircleCheck } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { ACCOUNT, USER } from "#/blocks/application-shell-03/data";
import { AVATAR } from "#/ui/avatar";
import { DROPDOWN_MENU } from "#/ui/dropdown-menu";
import { injectToastManager, type ToastData } from "#/ui/toast";
import { TOOLTIP } from "#/ui/tooltip";

// The avatar at the end of the header and the account's menu: who is
// signed in, the account's pages (`navigate`, React's `onNavigate`), and
// sign out (the app's to wire: a toast says what would happen). A component
// that renders the button and its menu (`contents`).
@Component({
    selector: "[fuiAccountMenu]",
    // TOOLTIP before DROPDOWN_MENU: on the trigger they share, the later part's
    // data-slot is the element's, and React's is the outermost trigger's.
    imports: [AVATAR, CLICKABLE, TOOLTIP, DROPDOWN_MENU],
    host: { class: "contents" },
    template: `
        <ng-container fuiTooltipRoot>
            <ng-container fuiDropdownMenuRoot>
                <button
                    fuiDropdownMenuTrigger
                    fuiTooltipTrigger
                    fuiClickableButton
                    variant="icon"
                    shape="square"
                    [class]="round"
                    [attr.aria-label]="user.name + ', account menu'"
                >
                    <span fuiAvatarRoot [class]="avatar">
                        <span fuiAvatarFallback>{{ user.initials }}</span>
                    </span>
                </button>
                <ng-template fuiDropdownMenuContent align="end">
                    <div fuiDropdownMenuGroup>
                        <div fuiDropdownMenuLabel>
                            <span [class]="name">{{ user.name }}</span>
                            <span [class]="email">{{ user.email }}</span>
                        </div>
                        @for (page of account; track page.id) {
                            <div fuiDropdownMenuItem (click)="navigate.emit(page.id)">{{ page.title }}</div>
                        }
                    </div>
                    <div fuiDropdownMenuSeparator></div>
                    <div fuiDropdownMenuItem (click)="signOut()">Sign out</div>
                </ng-template>
            </ng-container>
            <ng-template fuiTooltipContent>Account</ng-template>
        </ng-container>
    `,
})
export class AccountMenu {
    readonly navigate = output<string>();
    private readonly toasts = injectToastManager<ToastData>();
    protected readonly user = USER;
    protected readonly account = ACCOUNT;
    protected readonly round = "rounded-full";
    protected readonly avatar = "size-8";
    protected readonly name = "block font-medium text-palette-contrast";
    protected readonly email = "block";

    protected signOut(): void {
        this.toasts.add({
            title: "Signed out",
            description: `${USER.email} is signed out on this device.`,
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }
}
