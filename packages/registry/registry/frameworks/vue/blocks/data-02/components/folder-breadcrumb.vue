<script setup lang="ts">
import { ChevronRightIcon } from "@lucide/vue";
import { computed } from "vue";
import { folderLabel, folderPath } from "#/blocks/data-02/data";
import { Breadcrumb } from "#/ui/breadcrumb";

// Where the files are: every folder from the top down to the one shown,
// each a link back to it (an anchor: the app's router decides), the last one the current page.
const props = defineProps<{ folder: string }>();
const emit = defineEmits<{ folderChange: [folder: string] }>();

const path = computed(() => folderPath(props.folder));
</script>

<template>
    <Breadcrumb.Root aria-label="Folder path">
        <Breadcrumb.List>
            <template v-for="(id, index) in path" :key="id">
                <Breadcrumb.Separator v-if="index > 0">
                    <ChevronRightIcon class="rtl:-scale-x-100" />
                </Breadcrumb.Separator>
                <Breadcrumb.Item>
                    <Breadcrumb.Page v-if="id === folder">{{ folderLabel(id) }}</Breadcrumb.Page>
                    <Breadcrumb.Link v-else :href="`#${id}`" @click.prevent="emit('folderChange', id)">{{
                        folderLabel(id)
                    }}</Breadcrumb.Link>
                </Breadcrumb.Item>
            </template>
        </Breadcrumb.List>
    </Breadcrumb.Root>
</template>
