<script setup lang="ts">
import { FileUpload as FileUploadPrimitive } from "@fragiola/primitives-vue/file-upload";
import { Trash2Icon } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// ItemDeleteTrigger — a ghost square Clickable, a bin by default; name it.
// It removes its file and moves the focus on.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FileUploadPrimitive.ItemDeleteTrigger
        data-slot="file-upload-item-delete-trigger"
        :class="
            cn(
                clickable({ variant: 'ghost', shape: 'square', size: 'sm' }),
                foundation.disabled(),
                foundation.secondary(),
                'shrink-0',
                props.class,
            )
        "
    >
        <template v-if="$slots.render" #render="scope">
            <slot name="render" v-bind="scope" />
        </template>
        <slot><Trash2Icon /></slot>
    </FileUploadPrimitive.ItemDeleteTrigger>
</template>
