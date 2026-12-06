<script setup lang="ts">
import { FileUpload as FileUploadPrimitive } from "@fragiola/primitives-vue/file-upload";
import type { HTMLAttributes } from "vue";
import { file } from "#/families/file";
import { cn } from "#/lib/cn";

// ItemPreviewImage — the image (`file.image`); give it an `alt`.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FileUploadPrimitive.ItemPreviewImage data-slot="file-upload-item-preview-image" :class="cn(file.image(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FileUploadPrimitive.ItemPreviewImage>
</template>
