import { Component } from "@angular/core";
import { LucideFolderOpen, LucidePlus, LucideSearch } from "@lucide/angular";
import { CLICKABLE } from "#/components/atoms/clickable";
import { EMPTY } from "#/components/ui/empty";

// A projects page before the first project, in the default look: a featured
// icon, a title, a line that says what to do, and the actions, the primary
// one palette-neutral. Empty draws no box, so here it sits in a dashed
// outline; the second one is a search with no results, straight on the
// floor, with a single ghost action.
@Component({
    selector: "example-empty",
    imports: [CLICKABLE, EMPTY, LucideFolderOpen, LucidePlus, LucideSearch],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div fuiEmptyRoot class="rounded-lg border border-dashed border-palette-line">
                <div fuiEmptyHeader>
                    <span fuiEmptyIcon>
                        <svg lucideFolderOpen></svg>
                    </span>
                    <h3 fuiEmptyTitle>No projects yet</h3>
                    <p fuiEmptyDescription>
                        Projects hold your boards, files and members. Create
                        one, or import it from another tool.
                    </p>
                </div>
                <div fuiEmptyActions>
                    <button fuiClickableButton variant="outline">Import</button>
                    <button fuiClickableButton class="palette-neutral">
                        <svg lucidePlus></svg>
                        New project
                    </button>
                </div>
            </div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">no results</span>
                <div fuiEmptyRoot>
                    <div fuiEmptyHeader>
                        <span fuiEmptyIcon>
                            <svg lucideSearch></svg>
                        </span>
                        <h3 fuiEmptyTitle>No results for “roadmap”</h3>
                        <p fuiEmptyDescription>
                            Check the spelling, or search all workspaces.
                        </p>
                    </div>
                    <div fuiEmptyActions>
                        <button fuiClickableButton variant="ghost">Clear search</button>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class EmptyExample {}
