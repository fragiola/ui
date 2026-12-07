<script lang="ts">
import { AlertDialog as AlertDialogPrimitive } from "@fragiola/primitives-vue/alert-dialog";
import { createLayerParts } from "#/families/layer/parts";

const { Content: LayerContent } = createLayerParts(AlertDialogPrimitive);
</script>

<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "#/lib/cn";

// Content — the factory's panel, centred, with no close button: an alert
// dialog is dismissed by an explicit action, not a corner X. `z-50` lifts
// the wrapper over the backdrop's z-40.
// Its attributes (`final-focus`, `initial-focus`, listeners) go to the
// panel, as React spreads its props there, not to the centring wrapper.
defineOptions({ inheritAttrs: false });
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <div class="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
        <LayerContent
            v-bind="$attrs"
            data-slot="alert-dialog-content"
            :show-close="false"
            :class="cn('w-full max-w-lg', props.class)"
        >
            <template v-for="(_, name) in $slots" #[name]="scope">
                <slot :name="name" v-bind="scope ?? {}" />
            </template>
        </LayerContent>
    </div>
</template>
