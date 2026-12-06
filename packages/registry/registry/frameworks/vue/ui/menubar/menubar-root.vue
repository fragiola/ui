<script setup lang="ts">
import { Menubar as MenubarPrimitive } from "@fragiola/primitives-vue/menubar";
import type { HTMLAttributes } from "vue";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Root — the bar: a panel (`foundation.panel`) packing its items 4px apart,
// a column when `orientation="vertical"` (which falls through, as `loop`
// and `disabled` do).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <MenubarPrimitive
        data-slot="menubar"
        :class="
            cn(
                foundation.panel(),
                'flex w-fit items-center gap-1 p-1 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </MenubarPrimitive>
</template>
