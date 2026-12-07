<script setup lang="ts">
import {
    type BorderNode,
    createModel,
    type LayoutJson,
    type Model,
    type RowNode,
    type TabOf,
    type TabsetNode,
    useDockable,
} from "@fragiola/dockable-vue";
import {
    FileCodeIcon,
    FileTextIcon,
    FolderTreeIcon,
    type LucideIcon,
    SearchIcon,
    TerminalIcon,
} from "@lucide/vue";
import {
    type Component,
    defineComponent,
    h,
    type PropType,
    ref,
    type SlotsType,
    type VNode,
} from "vue";
import { Dockable } from "#/components/ui/dockable";

// Your own template. When Template.Simple is not the layout you want, write
// the one you want from the same parts — once, in your project — and use it
// as a one-liner everywhere, as Template.Simple is used:
//
//   <Workbench :model="model" v-slot="{ tab }"><Editor :tab="tab" /></Workbench>
//
// This one is an editor's workbench: an icon on every tab (from its
// component), a start border of tool panels, close buttons and the overflow
// menu, a file renamed in place (F2 on its tab, or a double click: type, then
// Enter to keep the name or Escape to drop it), and no maximize or popout. It is only the parts, assembled: no
// class of its own, so the palette, density and direction reach it as they
// reach Template.Simple. Copy it and change what your app needs. (Here it is
// written with render functions, to keep the example in one file; in your
// project each piece can be an SFC.)

type Types = {
    tabs: {
        file: { source: string };
        doc: { text: string };
        explorer: undefined;
        search: undefined;
        terminal: undefined;
    };
};

const ICONS: Record<TabOf<Types>["component"], LucideIcon> = {
    file: FileCodeIcon,
    doc: FileTextIcon,
    explorer: FolderTreeIcon,
    search: SearchIcon,
    terminal: TerminalIcon,
};

// ─── The template ───────────────────────────────────────────────────────────

// Vue's `h` cannot infer a generic SFC's type argument, so the render
// functions below take the parts as plain components.
const {
    Border,
    Borders,
    DropIndicator,
    Panel,
    Panels,
    Root,
    Row,
    Tab,
    TabClose,
    TabLabel,
    TabList,
    TabOverflowMenu,
    TabRename,
    TabSet,
    TabSetContent,
    TabSetHeader,
} = Dockable as unknown as Record<keyof typeof Dockable, Component>;

const Workbench = defineComponent({
    props: {
        model: { type: Object as PropType<Model<Types>>, required: true },
    },
    slots: Object as SlotsType<{ default: { tab: TabOf<Types> } }>,
    setup(props, { slots }) {
        return () =>
            h(
                Root,
                { model: props.model, class: "h-full" },
                () => [
                    h(Borders, null, {
                        bar: ({ border }: { border: BorderNode<Types> }) =>
                            toolBar(border),
                        default: () =>
                            h(Row, null, {
                                default: ({
                                    node,
                                }: {
                                    node: TabsetNode<Types> | RowNode<Types>;
                                }) => renderNode(node),
                            }),
                    }),
                    h(Panels, null, {
                        default: ({ tab }: { tab: TabOf<Types> }) =>
                            h(Panel, { node: tab }, () =>
                                slots.default({ tab }),
                            ),
                    }),
                    h(DropIndicator),
                ],
            );
    },
});

function renderNode(node: TabsetNode<Types> | RowNode<Types>): VNode {
    if (node.type === "row") {
        return h(Row, { node }, {
            default: ({
                node: child,
            }: {
                node: TabsetNode<Types> | RowNode<Types>;
            }) => renderNode(child),
        });
    }
    return h(TabSet, { node }, () => [
        h(TabSetHeader, null, () => [
            h(
                TabList,
                { "aria-label": "Open files" },
                {
                    default: ({ tab }: { tab: TabOf<Types> }) =>
                        h(FileTab, { tab }),
                },
            ),
            h(TabOverflowMenu, { node }),
        ]),
        h(TabSetContent),
    ]);
}

// A file's tab. F2 reaches `@rename-request` only when the model allows
// the rename; a double click asks the model the same question.
const FileTab = defineComponent({
    props: {
        tab: { type: Object as PropType<TabOf<Types>>, required: true },
    },
    setup(props) {
        const { model } = useDockable<Types>();
        const renaming = ref(false);
        const rename = () => {
            if (
                model.can("tab.rename", {
                    tabId: props.tab.id,
                    label: props.tab.label,
                })
            )
                renaming.value = true;
        };
        return () =>
            h(
                Tab,
                { node: props.tab, onRenameRequest: rename, onDblclick: rename },
                () => [
                    tabIcon(props.tab),
                    renaming.value
                        ? h(TabRename, {
                              node: props.tab,
                              onDone: () => {
                                  renaming.value = false;
                              },
                          })
                        : h(TabLabel, null, () => props.tab.label),
                    h(TabClose, { node: props.tab }),
                ],
            );
    },
});

function toolBar(node: BorderNode<Types>): VNode {
    return h(Border, { node }, () =>
        h(
            TabList,
            { "aria-label": "Tools" },
            {
                default: ({ tab }: { tab: TabOf<Types> }) =>
                    h(Tab, { node: tab }, () => [
                        tabIcon(tab),
                        h(TabLabel, null, () => tab.label),
                    ]),
            },
        ),
    );
}

function tabIcon(tab: TabOf<Types>): VNode {
    return h(ICONS[tab.component], { "aria-hidden": "true" });
}

// ─── Using it ───────────────────────────────────────────────────────────────

const file = (label: string, source: string) => ({
    component: "file" as const,
    label,
    data: { source },
});

const json: LayoutJson<Types> = {
    version: 1,
    borders: [
        {
            location: "start",
            selected: 0,
            size: 200,
            children: [
                { component: "explorer", label: "Explorer" },
                { component: "search", label: "Search" },
            ],
        },
        {
            location: "bottom",
            size: 120,
            children: [{ component: "terminal", label: "Terminal" }],
        },
    ],
    root: {
        type: "row",
        children: [
            {
                type: "tabset",
                weight: 60,
                children: [
                    file(
                        "app.tsx",
                        "export function App() {\n    return <Layout />;\n}",
                    ),
                    file("store.ts", "export const store = createStore();"),
                ],
            },
            {
                type: "tabset",
                weight: 40,
                children: [
                    {
                        component: "doc",
                        label: "README.md",
                        data: { text: "Run `pnpm dev` and open the app." },
                    },
                ],
            },
        ],
    },
};

const FILES = ["src/app.tsx", "src/store.ts", "README.md"];

const model = createModel<Types>(json);
</script>

<template>
    <Workbench :model="model" v-slot="{ tab }">
        <pre v-if="tab.component === 'file'" class="p-4 font-mono text-xs leading-relaxed">{{ tab.data.source }}</pre>
        <p v-else-if="tab.component === 'doc'" class="p-4 text-palette-accent/85">{{ tab.data.text }}</p>
        <ul
            v-else-if="tab.component === 'explorer'"
            class="flex flex-col gap-1 p-3 font-mono text-xs text-palette-accent/85"
        >
            <li v-for="name in FILES" :key="name">{{ name }}</li>
        </ul>
        <p v-else-if="tab.component === 'search'" class="p-3 text-palette-accent/85">No results yet.</p>
        <pre v-else-if="tab.component === 'terminal'" class="p-3 font-mono text-xs text-palette-accent/85">{{ "$ pnpm dev\nready in 412 ms" }}</pre>
    </Workbench>
</template>
