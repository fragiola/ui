<script setup lang="ts" generic="T extends DockableTypes = AnyTypes">
import type {
    AnyTypes,
    DockableTypes,
    Model,
    TabOf,
} from "@fragiola/dockable-vue";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";
import {
    Border,
    Borders,
    DropIndicator,
    Panel,
    Panels,
    Popout,
    PopoutTrigger,
    Root,
    Row,
    Tab,
    TabLabel,
    TabList,
    TabOverflowMenu,
} from "../parts";
import Node from "./dockable-template-simple-node.vue";

// Dockable.Template.Simple, in Vue (React's: ui/dockable/templates/
// simple.tsx) — the whole layout in one line, so a page does not
// re-assemble the tree every time:
//
//   <Dockable.Template.Simple :model="model" v-slot="{ tab }">
//       <Content :tab="tab" />
//   </Dockable.Template.Simple>
//
// Rows and tabsets (the recursion, in dockable-template-simple-node.vue),
// splitters, every tab's panel, the drop indicator, a close button on every
// tabset tab that may close, the overflow menu, maximize, the borders the
// model declares (tool panels: their tabs open and close the panel, with no
// close button), and popout windows with their trigger, on a tabset's
// header and on a border's strip — each shown only while the model allows
// it. It is assembled from the `Dockable.*` parts and nothing else: a layout
// that outgrows it copies these files and edits the parts. Other templates
// are examples to copy, never registry code.
//
// The template rules (the same as Input.Template.Simple):
// 1. No style of its own — no class, no tv(), nothing beyond the parts.
// 2. No appearance props — no variant, size, color, density.
// 3. One class, going to the main piece (Root): the palette channel.
//    The popout windows repeat it (Popout reads the root's palette).
//
// Ceiling of 7 props; it uses 3: model, the default slot (a tab's content,
// as Dockable.Panels gives it: React's children), class. Root's own props —
// popoutURL, keyMap, realtimeResize, supportsPopout, onPopoutOpen,
// onExternalDrag… — are behaviour, falling through to Root, not template
// configuration. popoutMirrorRoot defaults to true here: the theme lives on
// <html> (`data-theme`), and a window that did not mirror it would lose it.
//
// Accessible names are the parts' English defaults ("Tabs", "Resize",
// "Close <tab>", "Maximize", "Pop out").
const props = withDefaults(
    defineProps<{
        model: Model<T>;
        popoutMirrorRoot?: boolean | readonly string[];
        class?: HTMLAttributes["class"];
    }>(),
    { popoutMirrorRoot: true },
);

defineSlots<{
    /** A tab's content, in its panel — `tab.data` narrows on `tab.component`. */
    default: (scope: { tab: TabOf<T> }) => unknown;
}>();
</script>

<template>
    <Root
        :model="props.model"
        :class="cn(props.class)"
        :popout-mirror-root="props.popoutMirrorRoot"
    >
        <Borders>
            <!-- A border's strip, with its tabs and the button that pops its
                 open tab out (Dockable 0.4: the trigger acts on a border's
                 selected tab, and renders nothing while none is open); its
                 panel area is Borders' default. -->
            <template #bar="{ border }">
                <Border :node="border">
                    <TabList aria-label="Panels" v-slot="{ tab }">
                        <Tab :node="tab">
                            <TabLabel>{{ tab.label }}</TabLabel>
                        </Tab>
                    </TabList>
                    <TabOverflowMenu :node="border" />
                    <PopoutTrigger />
                </Border>
            </template>
            <Row v-slot="{ node }">
                <Node :node="node" />
            </Row>
        </Borders>
        <Panels v-slot="{ tab }">
            <Panel :node="tab">
                <slot :tab="tab as TabOf<T>" />
            </Panel>
        </Panels>
        <DropIndicator />
        <Popout>
            <Row v-slot="{ node }">
                <Node :node="node" />
            </Row>
            <DropIndicator />
        </Popout>
    </Root>
</template>
