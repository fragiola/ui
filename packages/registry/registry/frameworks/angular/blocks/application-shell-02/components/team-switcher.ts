import { Component, input, output } from "@angular/core";
import { LucideChevronsUpDown } from "@lucide/angular";
import { TEAMS, type Team } from "#/blocks/application-shell-02/data";
import { DROPDOWN_MENU } from "#/ui/dropdown-menu";
import { SIDEBAR } from "#/ui/sidebar";

// The team at the top of the column, and the menu that switches it: a
// radio group, so the menu says which team is current. The page beside the
// sidebar follows (its breadcrumb starts with the team); the team chosen is
// emitted (`change`, React's `onChange`). A component that renders the
// menu (`contents`).
@Component({
    selector: "[fuiTeamSwitcher]",
    imports: [DROPDOWN_MENU, LucideChevronsUpDown, SIDEBAR],
    host: { class: "contents" },
    template: `
        <ul fuiSidebarMenu>
            <li fuiSidebarMenuItem>
                <ng-container fuiDropdownMenuRoot>
                    <button fuiDropdownMenuTrigger fuiSidebarMenuButton size="lg" [attr.aria-label]="team().name + ', switch team'">
                        <span aria-hidden="true" [class]="mark">{{ team().initial }}</span>
                        <span [class]="identity">
                            <span [class]="name">{{ team().name }}</span>
                            <span [class]="plan">{{ team().plan }}</span>
                        </span>
                        <svg lucideChevronsUpDown [class]="chevron"></svg>
                    </button>
                    <ng-template fuiDropdownMenuContent align="start">
                        <div fuiDropdownMenuGroup>
                            <div fuiDropdownMenuLabel>Teams</div>
                            <div fuiDropdownMenuRadioGroup [value]="team().id" (valueChange)="select($event)">
                                @for (option of teams; track option.id) {
                                    <div fuiDropdownMenuRadioItem [value]="option.id">{{ option.name }}</div>
                                }
                            </div>
                        </div>
                    </ng-template>
                </ng-container>
            </li>
        </ul>
    `,
})
export class TeamSwitcher {
    readonly team = input.required<Team>();
    readonly change = output<Team>();
    protected readonly teams = TEAMS;
    protected readonly mark =
        "palette-neutral flex size-8 shrink-0 items-center justify-center rounded-md bg-palette-base font-semibold text-palette-contrast";
    protected readonly identity = "flex min-w-0 flex-col leading-tight";
    protected readonly name = "truncate font-medium text-palette-contrast";
    protected readonly plan = "truncate text-xs";
    protected readonly chevron = "ms-auto";

    protected select(id: string | null): void {
        const next = TEAMS.find((option) => option.id === id);
        if (next) this.change.emit(next);
    }
}
