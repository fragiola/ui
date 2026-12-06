<script setup lang="ts">
import { FileUpload as FileUploadPrimitive } from "@fragiola/primitives-vue/file-upload";
import type { AsProp } from "@fragiola/primitives-vue/render";
import type { HTMLAttributes } from "vue";
import { file } from "#/families/file";
import { cn } from "#/lib/cn";

// Item — one file (`file`), a control box (`file.item`). A palette is a
// plain class, which a variant cannot switch: a rejected file gets
// `palette-danger` (`file.rejected`) from its state, bound on its element
// (on `as`, an `li`, or the consumer's `#render` slot, whose `props` carry
// the class).
const props = defineProps<{
    file: File;
    as?: AsProp;
    class?: HTMLAttributes["class"];
}>();

const marked = (part: Record<string, unknown>, rejected: boolean) => ({
    ...part,
    class: cn(file.item(), rejected && file.rejected(), props.class),
});
</script>

<template>
    <FileUploadPrimitive.Item data-slot="file-upload-item" :file="props.file">
        <template #render="{ props: part, state, children }">
            <slot
                v-if="$slots.render"
                name="render"
                :props="marked(part, state.rejected)"
                :state="state"
                :children="children"
            />
            <component :is="props.as ?? 'li'" v-else v-bind="marked(part, state.rejected)">
                <component :is="children" />
            </component>
        </template>
        <template v-if="$slots.default" #default="scope">
            <slot v-bind="scope ?? {}" />
        </template>
    </FileUploadPrimitive.Item>
</template>
