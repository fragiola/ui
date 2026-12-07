import {
    afterNextRender,
    Component,
    computed,
    DestroyRef,
    ElementRef,
    inject,
    input,
    type Signal,
    signal,
} from "@angular/core";
import { TEXT } from "#/atoms/text";
import { EditorTabs } from "#/blocks/application-shell-04/components/editor-tabs";
import { FileTree } from "#/blocks/application-shell-04/components/file-tree";
import { FIRST_FILE } from "#/blocks/application-shell-04/data";
import { cn } from "#/lib/cn";
import { SPLITTER } from "#/ui/splitter";

// Application Shell 04 — an explorer: the project's files in a Tree, in a
// Splitter pane beside the open files in tabs. Choosing a file opens it in
// a tab, or brings its tab to the front; closing the tab in front shows
// the one before it. The separator resizes the panes by pointer, or with
// the arrows once focused (Enter collapses the tree). Under 40rem the
// panes stack, the tree above the tabs, and the separator resizes them
// vertically.
//
//   <div fuiApplicationShell04></div>
//
// The one input is `class`, the palette channel (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

// Below this inline size the panes stack.
const STACK_BELOW_REM = 40;

@Component({
    selector: "[fuiApplicationShell04]",
    imports: [EditorTabs, FileTree, SPLITTER, TEXT],
    host: { "[class]": "classes()" },
    template: `
        <header [class]="header">
            <h1 fuiTextHeading [class]="title">acme-web</h1>
        </header>
        <main [class]="body">
            <!-- A new orientation is a new layout: the splitter starts over. -->
            @for (layout of [stacked() ? "stacked" : "side"]; track layout) {
                <div fuiSplitterGroup [orientation]="stacked() ? 'vertical' : 'horizontal'" [class]="group">
                    <div
                        fuiSplitterPanel
                        id="files"
                        [defaultSize]="stacked() ? '40%' : '30%'"
                        [minSize]="stacked() ? '20%' : '10rem'"
                        maxSize="70%"
                        collapsible
                    >
                        <section aria-label="Explorer" [class]="explorer">
                            <div fuiFileTree [active]="active()" (open)="open($event)"></div>
                        </section>
                    </div>
                    <div fuiSplitterSeparator aria-label="Resize the explorer">
                        <span fuiSplitterGrip></span>
                    </div>
                    <div fuiSplitterPanel id="editor" minSize="30%">
                        <section aria-label="Editor" [class]="editor">
                            <div
                                fuiEditorTabs
                                [tabs]="tabs()"
                                [active]="active()"
                                (activate)="active.set($event)"
                                (close)="close($event)"
                            ></div>
                        </section>
                    </div>
                </div>
            }
        </main>
    `,
})
export class ApplicationShell04 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly stacked = injectStacked();
    protected readonly tabs = signal<readonly string[]>([FIRST_FILE]);
    protected readonly active = signal<string | undefined>(FIRST_FILE);
    protected readonly classes = computed(() =>
        cn(
            "palette-surface flex h-full min-h-[32rem] w-full flex-col bg-palette-base text-palette-contrast",
            this.userClass(),
        ),
    );
    protected readonly header =
        "flex h-12 shrink-0 items-center border-b border-palette-line px-4";
    protected readonly title = "text-sm";
    protected readonly body = "flex min-h-0 flex-1";
    protected readonly group = "h-full w-full";
    protected readonly explorer = "h-full overflow-auto p-1";
    protected readonly editor = "h-full";

    protected open(id: string): void {
        this.tabs.update((open) => (open.includes(id) ? open : [...open, id]));
        this.active.set(id);
    }

    protected close(id: string): void {
        const tabs = this.tabs();
        const index = tabs.indexOf(id);
        const rest = tabs.filter((tab) => tab !== id);
        this.tabs.set(rest);
        if (this.active() === id) this.active.set(rest[Math.max(0, index - 1)]);
    }
}

// Whether the block is narrower than STACK_BELOW_REM, measured on the
// block itself (the host of the component that injects it, not the
// window), so it stacks in a narrow column too.
function injectStacked(): Signal<boolean> {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const stacked = signal(false);
    let observer: ResizeObserver | undefined;
    afterNextRender(() => {
        observer = new ResizeObserver(([entry]) => {
            if (!entry) return;
            const rem = Number.parseFloat(
                getComputedStyle(document.documentElement).fontSize,
            );
            stacked.set(entry.contentRect.width < STACK_BELOW_REM * rem);
        });
        observer.observe(host);
    });
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
    return stacked.asReadonly();
}
