<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { Badge } from "#/atoms/badge";
import { cn } from "#/lib/cn";

// MenuBadge — Badge, as it is: a counter is a badge. It sits in the item's
// end-side slot, as MenuAction does.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <Badge
        data-slot="sidebar-menu-badge"
        :class="
            cn(
                'absolute end-1 top-1.5 peer-data-[size=sm]/menu-button:top-1 peer-data-[size=lg]/menu-button:top-3.5 group-data-[collapsible=icon]/sidebar:hidden',
                'pointer-events-none tabular-nums select-none',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </Badge>
</template>
