<script setup lang="ts">
import { Flow as FlowPrimitive } from "@fragiola/flow-vue";

// Viewport — the pannable, zoomable layer: the Edges, the Nodes and the
// ConnectionLine inside, in flow coordinates. No member: its class falls
// through.
</script>

<template>
    <FlowPrimitive.Viewport data-slot="flow-viewport">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FlowPrimitive.Viewport>
</template>
