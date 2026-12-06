<script setup lang="ts">
import { Avatar as AvatarPrimitive } from "@fragiola/primitives-vue/avatar";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Root — round and clipped; the size is the consumer's class (default
// size-10).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <AvatarPrimitive.Root
        data-slot="avatar"
        :class="cn('relative flex size-10 shrink-0 overflow-hidden rounded-full', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AvatarPrimitive.Root>
</template>
