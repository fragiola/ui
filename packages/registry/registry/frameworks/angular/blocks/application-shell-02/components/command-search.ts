import { Component, output, signal } from "@angular/core";
import {
    LucideFileText,
    LucideSearch,
    LucideUsersRound,
} from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { PAGES, TEAMS, type Team } from "#/blocks/application-shell-02/data";
import { COMMAND } from "#/ui/command";
import { DIALOG } from "#/ui/dialog";
import { Kbd } from "#/ui/kbd";

// Search the app from anywhere: the button in the header, or ⌘K / Ctrl+K
// on the page, opens a command palette in a dialog. It finds every page
// (by its title, or the item and group it is under) and every team;
// choosing one goes there (`navigate`, `team`: React's `onNavigate` and
// `onTeam`) and closes the dialog, which gives the focus back to where it
// was. A component that renders the dialog (`contents`).
@Component({
    selector: "[fuiCommandSearch]",
    imports: [
        CLICKABLE,
        COMMAND,
        DIALOG,
        Kbd,
        LucideFileText,
        LucideSearch,
        LucideUsersRound,
    ],
    host: {
        class: "contents",
        "(document:keydown)": "onKeyDown($event)",
    },
    template: `
        <ng-container fuiDialogRoot [open]="open()" (openChange)="open.set($event)">
            <button fuiDialogTrigger fuiClickableButton variant="outline" size="sm" aria-keyshortcuts="Meta+K Control+K">
                <svg lucideSearch></svg>
                <span [class]="label">Search…</span>
                <span [class]="narrowLabel">Search</span>
                <kbd fuiKbd [class]="shortcut">⌘K</kbd>
            </button>
            <ng-template fuiDialogPortal>
                <div fuiDialogBackdrop></div>
                <div fuiDialogContent [showClose]="false" [class]="clip">
                    <h2 fuiDialogTitle [class]="hidden">Search</h2>
                    <div fuiCommandRoot [class]="borderless">
                        <div fuiCommandInput aria-label="Search pages and teams" placeholder="Go to a page or a team…"></div>
                        <div fuiCommandList>
                            <div fuiCommandGroup>
                                <div fuiCommandGroupLabel>Pages</div>
                                @for (page of pages; track page.id) {
                                    <div
                                        fuiCommandItem
                                        [value]="page.title"
                                        [keywords]="[page.item.title, page.group.label]"
                                        (itemSelect)="goTo(page.id)"
                                    >
                                        <svg lucideFileText></svg>
                                        <span>{{ page.title }}</span>
                                    </div>
                                }
                            </div>
                            <div fuiCommandGroup>
                                <div fuiCommandGroupLabel>Teams</div>
                                @for (option of teams; track option.id) {
                                    <div fuiCommandItem [value]="'Switch to ' + option.name" (itemSelect)="switchTo(option)">
                                        <svg lucideUsersRound></svg>
                                        <span>Switch to {{ option.name }}</span>
                                    </div>
                                }
                            </div>
                        </div>
                        <div fuiCommandEmpty>No page or team found.</div>
                    </div>
                </div>
            </ng-template>
        </ng-container>
    `,
})
export class CommandSearch {
    readonly navigate = output<string>();
    readonly team = output<Team>();
    protected readonly open = signal(false);
    protected readonly pages = PAGES;
    protected readonly teams = TEAMS;
    protected readonly label = "hidden @lg:inline";
    protected readonly narrowLabel = "sr-only @lg:hidden";
    protected readonly shortcut = "hidden @lg:inline-flex";
    protected readonly clip = "overflow-hidden";
    protected readonly hidden = "sr-only";
    protected readonly borderless = "border-0";

    protected onKeyDown(event: KeyboardEvent): void {
        if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            this.open.update((value) => !value);
        }
    }

    protected goTo(page: string): void {
        this.navigate.emit(page);
        this.open.set(false);
    }

    protected switchTo(team: Team): void {
        this.team.emit(team);
        this.open.set(false);
    }
}
