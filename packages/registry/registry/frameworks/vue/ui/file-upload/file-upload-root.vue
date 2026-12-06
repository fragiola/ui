<script setup lang="ts">
import { FileUpload as FileUploadPrimitive } from "@fragiola/primitives-vue/file-upload";
import type { HTMLAttributes } from "vue";

import { cn } from "#/lib/cn";

// Root — a column: the Label, the Dropzone, the list. `v-model:value`,
// `accept`, `max-files`, `max-file-size`, `validate`, `name` and
// `announcement` fall through to Fragiola Primitives' FileUpload.Root; its
// default slot gets the state (`value`, `rejectedFiles`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FileUploadPrimitive.Root data-slot="file-upload" :class="cn('flex w-full flex-col gap-3', props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FileUploadPrimitive.Root>
</template>
