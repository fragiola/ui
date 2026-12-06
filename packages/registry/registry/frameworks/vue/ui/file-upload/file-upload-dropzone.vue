<script setup lang="ts">
import { FileUpload as FileUploadPrimitive } from "@fragiola/primitives-vue/file-upload";
import type { HTMLAttributes } from "vue";
import { file } from "#/families/file";
import { cn } from "#/lib/cn";

// Dropzone — the Drop Zone's target (`file.dropZone`): the dashed `ring`
// drop outline while files are dragged over it.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FileUploadPrimitive.Dropzone data-slot="file-upload-dropzone" :class="cn(file.dropZone(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FileUploadPrimitive.Dropzone>
</template>
