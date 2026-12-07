import { Component } from "@angular/core";
import {
    LucideDynamicIcon,
    LucideFileCode,
    LucideFolderTree,
    LucideGitBranch,
    type LucideIcon,
    LucideSearch,
} from "@lucide/angular";
import { split } from "#/components/families/split";
import { SPLITTER } from "#/components/ui/splitter";

// An editor's layout composed from the parts, for what Template.Simple does
// not do: a name for every separator, and a sidebar that collapses to a
// rail of icons. The sidebar collapses past its minimum (or with Enter on
// its rule) to 3rem; its labels wear `split.expanded`, hidden while the
// panel is collapsed, and the rail steps to the `soft` fill. The editor and
// the terminal are a vertical group nested in the main panel; the terminal
// collapses to nothing, or with Enter on its rule: the editor above it is
// not collapsible, so Enter toggles the panel after the rule. Copy it and change what your app needs.

const VIEWS: { label: string; icon: LucideIcon }[] = [
    { label: "Explorer", icon: LucideFolderTree },
    { label: "Search", icon: LucideSearch },
    { label: "Source control", icon: LucideGitBranch },
];

@Component({
    selector: "example-splitter-ide",
    imports: [SPLITTER, LucideDynamicIcon, LucideFileCode],
    template: `
        <div fuiSplitterGroup class="h-full">
            <div
                fuiSplitterPanel
                id="sidebar"
                defaultSize="24%"
                minSize="11rem"
                maxSize="40%"
                collapsible
                collapsedSize="3rem"
            >
                <nav aria-label="Views" class="flex flex-col gap-1 p-2">
                    @for (view of views; track view.label) {
                        <button
                            type="button"
                            [attr.aria-label]="view.label"
                            class="flex h-8 items-center gap-2 rounded-md px-2 text-palette-accent/85 hover:bg-palette-soft hover:text-palette-contrast focus-visible:outline-2 focus-visible:outline-palette-ring"
                        >
                            <svg [lucideIcon]="view.icon" aria-hidden="true" class="size-4 shrink-0"></svg>
                            <span [class]="label">{{ view.label }}</span>
                        </button>
                    }
                </nav>
            </div>
            <div fuiSplitterSeparator aria-label="Resize the sidebar">
                <span fuiSplitterGrip></span>
            </div>
            <div fuiSplitterPanel id="main">
                <div fuiSplitterGroup orientation="vertical" class="h-full">
                    <div fuiSplitterPanel id="editor" minSize="30%">
                        <section aria-label="Editor" class="flex flex-col gap-2 p-4">
                            <h2 class="flex items-center gap-2 font-medium">
                                <svg lucideFileCode aria-hidden="true" class="size-4"></svg>
                                app.tsx
                            </h2>
                            <pre dir="ltr" class="font-mono text-xs text-palette-accent/85">{{ code }}</pre>
                        </section>
                    </div>
                    <div fuiSplitterSeparator aria-label="Resize the terminal">
                        <span fuiSplitterGrip></span>
                    </div>
                    <div fuiSplitterPanel id="terminal" defaultSize="30%" minSize="20%" collapsible>
                        <section aria-label="Terminal" class="p-4">
                            <pre dir="ltr" class="font-mono text-xs text-palette-accent/85">{{ terminal }}</pre>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class SplitterIde {
    protected readonly views = VIEWS;
    protected readonly label = split.expanded({ class: "truncate" });
    protected readonly code =
        "export function App() {\n    return <Layout />;\n}";
    protected readonly terminal = "$ pnpm dev\n  ready in 312 ms";
}
