<script setup lang="ts">
import { NavigationMenu as NavigationMenuPrimitive } from "@fragiola/primitives-vue/navigation-menu";
import type { HTMLAttributes } from "vue";
import { POSITIONER_DEFAULTS } from "#/lib/base";
import { cn } from "#/lib/cn";

// Positioner — places the popup under the open trigger, with Base UI's
// collision padding (POSITIONER_DEFAULTS). Side, align and offsets fall
// through.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <NavigationMenuPrimitive.Positioner
        v-bind="POSITIONER_DEFAULTS"
        data-slot="navigation-menu-positioner"
        :class="cn('z-50 outline-none', props.class)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </NavigationMenuPrimitive.Positioner>
</template>
