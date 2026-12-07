<script setup lang="ts">
import { FileCodeIcon, FolderTreeIcon, GitBranchIcon, type LucideIcon, SearchIcon } from "@lucide/vue";
import { split } from "#/components/families/split";
import { Splitter } from "#/components/ui/splitter";

// An editor's layout composed from the parts, for what Template.Simple does
// not do: a name for every separator, and a sidebar that collapses to a
// rail of icons. The sidebar collapses past its minimum (or with Enter on
// its rule) to 3rem; its labels wear `split.expanded`, hidden while the
// panel is collapsed, and the rail steps to the `soft` fill. The editor and
// the terminal are a vertical group nested in the main panel; the terminal
// collapses to nothing, or with Enter on its rule: the editor above it is
// not collapsible, so Enter toggles the panel after the rule. Copy it and change what your app needs.

const VIEWS: { label: string; Icon: LucideIcon }[] = [
    { label: "Explorer", Icon: FolderTreeIcon },
    { label: "Search", Icon: SearchIcon },
    { label: "Source control", Icon: GitBranchIcon },
];

const EDITOR = "export function App() {\n    return <Layout />;\n}";
const TERMINAL = "$ pnpm dev\n  ready in 312 ms";
</script>

<template>
    <Splitter.Group class="h-full">
        <Splitter.Panel id="sidebar" default-size="24%" min-size="11rem" max-size="40%" collapsible collapsed-size="3rem">
            <nav aria-label="Views" class="flex flex-col gap-1 p-2">
                <button
                    v-for="{ label, Icon } in VIEWS"
                    :key="label"
                    type="button"
                    :aria-label="label"
                    class="flex h-8 items-center gap-2 rounded-md px-2 text-palette-accent/85 hover:bg-palette-soft hover:text-palette-contrast focus-visible:outline-2 focus-visible:outline-palette-ring"
                >
                    <component :is="Icon" aria-hidden="true" class="size-4 shrink-0" />
                    <span :class="split.expanded({ class: 'truncate' })">{{ label }}</span>
                </button>
            </nav>
        </Splitter.Panel>
        <Splitter.Separator aria-label="Resize the sidebar">
            <Splitter.Grip />
        </Splitter.Separator>
        <Splitter.Panel id="main">
            <Splitter.Group orientation="vertical" class="h-full">
                <Splitter.Panel id="editor" min-size="30%">
                    <section aria-label="Editor" class="flex flex-col gap-2 p-4">
                        <h2 class="flex items-center gap-2 font-medium">
                            <FileCodeIcon aria-hidden="true" class="size-4" />app.tsx</h2>
                        <pre dir="ltr" class="font-mono text-xs text-palette-accent/85">{{ EDITOR }}</pre>
                    </section>
                </Splitter.Panel>
                <Splitter.Separator aria-label="Resize the terminal">
                    <Splitter.Grip />
                </Splitter.Separator>
                <Splitter.Panel id="terminal" default-size="30%" min-size="20%" collapsible>
                    <section aria-label="Terminal" class="p-4">
                        <pre dir="ltr" class="font-mono text-xs text-palette-accent/85">{{ TERMINAL }}</pre>
                    </section>
                </Splitter.Panel>
            </Splitter.Group>
        </Splitter.Panel>
    </Splitter.Group>
</template>
