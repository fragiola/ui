<script setup lang="ts">
import { Flow as FlowPrimitive } from "@fragiola/flow-vue";
import type { HTMLAttributes } from "vue";
import { graph } from "#/families/graph";
import { cn } from "#/lib/cn";

// Background — the pattern behind the viewport (`variant`: dots, lines or
// cross), in the palette's `line`. Before the Viewport, inside the Root.
// `variant`, `gap`, `size` and `offset` fall through.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FlowPrimitive.Background
        data-slot="flow-background"
        aria-hidden="true"
        :class="cn(graph.background(), props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FlowPrimitive.Background>
</template>
