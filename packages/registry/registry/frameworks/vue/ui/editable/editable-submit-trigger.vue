<script setup lang="ts">
import { Editable as EditablePrimitive } from "@fragiola/primitives-vue/editable";
import { CheckIcon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// SubmitTrigger — a ghost square Clickable (a check, shown while editing) unless given content.
// Name it (`aria-label`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <EditablePrimitive.SubmitTrigger
        data-slot="editable-submit-trigger"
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
            <CheckIcon />
        </template>
    </EditablePrimitive.SubmitTrigger>
</template>
