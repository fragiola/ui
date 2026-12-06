<script setup lang="ts">
import { Editable as EditablePrimitive } from "@fragiola/primitives-vue/editable";
import { XIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// CancelTrigger — a ghost square Clickable (a cross, shown while editing) unless given content.
// Name it (`aria-label`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <EditablePrimitive.CancelTrigger
        data-slot="editable-cancel-trigger"
        :class="
            cn(
                clickable({ variant: 'ghost', shape: 'square' }),
                foundation.disabled(),
                foundation.secondary(),
                'shrink-0',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
        <template v-if="!$slots.default && !$slots.render" #default>
            <XIcon />
        </template>
    </EditablePrimitive.CancelTrigger>
</template>
