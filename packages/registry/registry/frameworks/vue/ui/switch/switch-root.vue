<script setup lang="ts">
import { Switch as SwitchPrimitive } from "@fragiola/primitives-vue/switch";
import type { HTMLAttributes } from "vue";
import { choice } from "#/families/choice";
import { cn } from "#/lib/cn";

// Root — the body, the choice family's `track` (`rail` off, `ring` on, the
// slider's two colours). `v-model:checked` and `disabled` fall through to
// Fragiola Primitives' Switch.Root.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <SwitchPrimitive.Root data-slot="switch" :class="cn(choice.track(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </SwitchPrimitive.Root>
</template>
