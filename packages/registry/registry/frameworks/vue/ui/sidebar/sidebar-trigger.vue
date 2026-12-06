<script setup lang="ts">
import { PanelLeftIcon } from "@lucide/vue";
import { Clickable } from "#/atoms/clickable";
import { useSidebar } from "./sidebar-provider.vue";

// Trigger — the icon button, not a new one: Clickable, icon fill, square
// form. The panel icon mirrors under RTL. A consumer's `@click` runs too;
// its `class` falls through to the button, which merges it.
const { toggleSidebar } = useSidebar();
</script>

<template>
    <Clickable.Button
        data-slot="sidebar-trigger"
        variant="icon"
        shape="square"
        size="sm"
        @click="toggleSidebar"
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <template #default="scope">
            <slot v-bind="scope ?? {}">
                <PanelLeftIcon class="rtl:-scale-x-100" />
                <span class="sr-only">Toggle Sidebar</span>
            </slot>
        </template>
    </Clickable.Button>
</template>
