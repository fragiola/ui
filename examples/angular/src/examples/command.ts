import { Component, signal } from "@angular/core";
import {
    LucideCalendar,
    LucideFileText,
    LucidePlus,
    LucideSearch,
    LucideSettings,
    LucideUser,
} from "@lucide/angular";
import { CLICKABLE } from "#/components/atoms/clickable";
import { COMMAND, type CommandActionGroup } from "#/components/ui/command";
import { DIALOG } from "#/components/ui/dialog";
import { Kbd } from "#/components/ui/kbd";

// A project tool's command palette, twice: on the page, and in a dialog
// opened by its button or by Cmd/Ctrl+K (the app's own shortcut). Typing
// filters the actions and highlights the best match, the arrows move the
// highlight, Enter runs it. The focus stays in the input. The page's
// palette is the template; the dialog's is written from its parts.
@Component({
    selector: "example-command",
    imports: [CLICKABLE, COMMAND, DIALOG, Kbd, LucideFileText, LucideSearch],
    host: { class: "contents", "(document:keydown)": "onKeyDown($event)" },
    template: `
        <div class="palette-surface flex w-full flex-col items-start gap-4 bg-palette-base text-palette-contrast">
            <div fuiCommandTemplateSimple [groups]="groups" aria-label="Command" class="h-auto max-w-sm"></div>
            <div class="flex items-center gap-3">
                <ng-container fuiDialogRoot [(open)]="open">
                    <button fuiDialogTrigger fuiClickableButton variant="outline">
                        <svg lucideSearch></svg>
                        Search…
                        <kbd fuiKbd>⌘K</kbd>
                    </button>
                    <ng-template fuiDialogPortal>
                        <div fuiDialogBackdrop></div>
                        <div fuiDialogContent [showClose]="false" class="overflow-hidden">
                            <h2 fuiDialogTitle class="sr-only">Command palette</h2>
                            <div fuiCommandRoot class="border-0">
                                <div fuiCommandInput aria-label="Command" placeholder="Type a command or search…"></div>
                                <div fuiCommandList>
                                    <div fuiCommandGroup>
                                        <div fuiCommandGroupLabel>Navigation</div>
                                        @for (page of pages; track page) {
                                            <div fuiCommandItem [value]="'Go to ' + page" (itemSelect)="go($event.value)">
                                                <svg lucideFileText></svg>
                                                <span>Go to {{ page }}</span>
                                            </div>
                                        }
                                    </div>
                                </div>
                                <div fuiCommandEmpty>No results found.</div>
                            </div>
                        </div>
                    </ng-template>
                </ng-container>
                <span class="text-sm text-palette-accent/85">{{ ran() ? "Ran “" + ran() + "”." : "Nothing run yet." }}</span>
            </div>
        </div>
    `,
})
export default class CommandExample {
    protected readonly ran = signal<string | null>(null);
    protected readonly open = signal(false);
    protected readonly pages = ["Inbox", "My issues", "Projects", "Roadmap"];

    readonly #run = (value: string) => this.ran.set(value);

    protected readonly groups: CommandActionGroup[] = [
        {
            label: "Suggestions",
            actions: [
                {
                    value: "New issue",
                    icon: LucidePlus,
                    shortcut: "C",
                    onSelect: this.#run,
                },
                {
                    value: "Open calendar",
                    icon: LucideCalendar,
                    keywords: ["schedule", "events"],
                    onSelect: this.#run,
                },
                {
                    value: "Search documents",
                    icon: LucideFileText,
                    shortcut: "/",
                    onSelect: this.#run,
                },
            ],
        },
        {
            label: "Settings",
            actions: [
                {
                    value: "Profile",
                    icon: LucideUser,
                    shortcut: "⌘P",
                    onSelect: this.#run,
                },
                {
                    value: "Preferences",
                    icon: LucideSettings,
                    shortcut: "⌘,",
                    onSelect: this.#run,
                },
                { value: "Billing", disabled: true },
            ],
        },
    ];

    protected go(value: string): void {
        this.ran.set(value);
        this.open.set(false);
    }

    protected onKeyDown(event: KeyboardEvent): void {
        if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            this.open.update((value) => !value);
        }
    }
}
