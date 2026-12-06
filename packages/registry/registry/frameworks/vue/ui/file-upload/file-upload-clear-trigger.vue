<script setup lang="ts">
import { FileUpload as FileUploadPrimitive } from "@fragiola/primitives-vue/file-upload";
import type { HTMLAttributes } from "vue";
import { clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// ClearTrigger — a ghost Clickable that removes every file, hidden while
// there is none.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FileUploadPrimitive.ClearTrigger data-slot="file-upload-clear-trigger" :class="cn(clickable({ variant: 'ghost', size: 'sm' }), foundation.disabled(), 'self-start', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FileUploadPrimitive.ClearTrigger>
</template>
