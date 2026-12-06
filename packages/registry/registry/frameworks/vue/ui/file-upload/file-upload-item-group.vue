<script setup lang="ts">
import { FileUpload as FileUploadPrimitive } from "@fragiola/primitives-vue/file-upload";
import type { HTMLAttributes } from "vue";
import { file } from "#/families/file";
import { cn } from "#/lib/cn";

// ItemGroup — the list (`file.list`).
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <FileUploadPrimitive.ItemGroup data-slot="file-upload-item-group" :class="cn(file.list(), props.class)">
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </FileUploadPrimitive.ItemGroup>
</template>
