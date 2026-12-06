<script setup lang="ts">
import { Switch as SwitchPrimitive } from "@fragiola/primitives-vue/switch";
import type { HTMLAttributes } from "vue";
import { choice } from "#/families/choice";
import { cn } from "#/lib/cn";

// Thumb — the knob. It follows the track's shape (`rounded-pill`), so at
// `data-radius="flat"` a square track slides a square thumb.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SwitchPrimitive.Thumb data-slot="switch-thumb" :class="cn(choice.thumb(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SwitchPrimitive.Thumb>
</template>
