<script setup lang="ts">
import { Avatar as AvatarPrimitive } from "@fragiola/primitives-vue/avatar";
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Fallback — centred initials on the soft role, shown until the image loads
// (or when it fails).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <AvatarPrimitive.Fallback
        data-slot="avatar-fallback"
        :class="
            cn(
                'absolute inset-0 flex size-full items-center justify-center rounded-full bg-palette-soft text-sm font-medium text-palette-contrast',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </AvatarPrimitive.Fallback>
</template>
