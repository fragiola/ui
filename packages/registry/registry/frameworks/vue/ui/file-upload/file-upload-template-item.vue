<script setup lang="ts">
import FileUploadItem from "./file-upload-item.vue";
import FileUploadItemDeleteTrigger from "./file-upload-item-delete-trigger.vue";
import FileUploadItemError from "./file-upload-item-error.vue";
import FileUploadItemIcon from "./file-upload-item-icon.vue";
import FileUploadItemName from "./file-upload-item-name.vue";
import FileUploadItemPreview from "./file-upload-item-preview.vue";
import FileUploadItemPreviewImage from "./file-upload-item-preview-image.vue";
import FileUploadItemSizeText from "./file-upload-item-size-text.vue";
import FileUploadItemText from "./file-upload-item-text.vue";

// One file of Template.Simple: its preview or icon, its name, its size or
// its reason (a rejection's first, in English), and its delete button.
const props = defineProps<{ file: File; reasons?: readonly string[] }>();

const REASONS: Record<string, string> = {
    "invalid-type": "This file type is not accepted.",
    "too-large": "This file is too large.",
    "too-small": "This file is too small.",
    "too-many": "Too many files.",
};

function reasonText(reasons: readonly string[]): string {
    const reason = reasons[0] ?? "";
    return REASONS[reason] ?? reason;
}
</script>

<template>
    <FileUploadItem :file="props.file">
        <FileUploadItemPreview v-if="props.file.type.startsWith('image/')">
            <FileUploadItemPreviewImage alt="" />
        </FileUploadItemPreview>
        <FileUploadItemIcon v-else />
        <FileUploadItemText>
            <FileUploadItemName />
            <FileUploadItemError v-if="props.reasons">{{ reasonText(props.reasons) }}</FileUploadItemError>
            <FileUploadItemSizeText v-else />
        </FileUploadItemText>
        <FileUploadItemDeleteTrigger :aria-label="`Delete ${props.file.name}`" />
    </FileUploadItem>
</template>
