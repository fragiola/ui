<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { file } from "#/families/file";
import { cn } from "#/lib/cn";
import FileUploadDropzone from "./file-upload-dropzone.vue";
import FileUploadDropzoneIcon from "./file-upload-dropzone-icon.vue";
import FileUploadHiddenInput from "./file-upload-hidden-input.vue";
import FileUploadItemGroup from "./file-upload-item-group.vue";
import FileUploadItemText from "./file-upload-item-text.vue";
import FileUploadLabel from "./file-upload-label.vue";
import FileUploadRoot from "./file-upload-root.vue";
import FileUploadTemplateItem from "./file-upload-template-item.vue";

// Template.Simple — the common file upload: the Label (`label`), the
// Dropzone with its icon, "Click to upload or drag and drop" and `hint`,
// the hidden input, and every file (accepted, then rejected with its reason
// in English) with its delete button ("Delete <name>"). Every Root prop,
// listener and `v-model:value` falls through; `class` goes to the root.
const props = defineProps<{
    label?: string;
    hint?: string;
    class?: HTMLAttributes["class"];
}>();

const keyOf = (item: File) => `${item.name}:${item.size}:${item.lastModified}`;
</script>

<template>
    <FileUploadRoot v-slot="{ value, rejectedFiles }" :class="cn(props.class)">
        <FileUploadLabel v-if="props.label">{{ props.label }}</FileUploadLabel>
        <FileUploadDropzone>
            <FileUploadDropzoneIcon />
            <FileUploadItemText>
                <span :class="file.label()">Click to upload or drag and drop</span>
                <span v-if="props.hint" :class="file.meta()">{{ props.hint }}</span>
            </FileUploadItemText>
        </FileUploadDropzone>
        <FileUploadHiddenInput />
        <FileUploadItemGroup v-if="value.length + rejectedFiles.length">
            <FileUploadTemplateItem v-for="item in value" :key="keyOf(item)" :file="item" />
            <FileUploadTemplateItem
                v-for="rejection in rejectedFiles"
                :key="`rejected:${keyOf(rejection.file)}`"
                :file="rejection.file"
                :reasons="rejection.reasons"
            />
        </FileUploadItemGroup>
    </FileUploadRoot>
</template>
