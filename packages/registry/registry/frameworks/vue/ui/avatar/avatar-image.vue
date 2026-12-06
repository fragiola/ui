<script setup lang="ts">
import { Avatar as AvatarPrimitive } from "@fragiola/primitives-vue/avatar";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Image — fills the root and fades in once loaded (`src`, `alt` fall
// through to the primitive, which tracks the loading status).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <AvatarPrimitive.Image
        data-slot="avatar-image"
        :class="
            cn(
                'aspect-square size-full object-cover',
                'transition-opacity duration-150 data-starting-style:opacity-0',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AvatarPrimitive.Image>
</template>
