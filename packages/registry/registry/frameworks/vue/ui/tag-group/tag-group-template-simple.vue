<script setup lang="ts">
import { useAttrs } from "vue";
import TagGroupLabel from "./tag-group-label.vue";
import TagGroupList from "./tag-group-list.vue";
import TagGroupRemoveButton from "./tag-group-remove-button.vue";
import TagGroupRoot from "./tag-group-root.vue";
import TagGroupTag from "./tag-group-tag.vue";
import TagGroupTagCell from "./tag-group-tag-cell.vue";

type TagEntry = string | { value: string; label: string };

// Template.Simple — the common tag group: a Label (when `label` is given),
// then a tag per entry of `tags` (a string, or `{ value, label }`), each
// with a RemoveButton ("Remove <label>") when a `@remove` listener is bound.
// Every Root prop and listener falls through; `class` goes to the root.
// Without a `label`, `aria-label` or `aria-labelledby` names the List.
const props = defineProps<{
    tags: readonly TagEntry[];
    label?: string;
    ariaLabel?: string;
    ariaLabelledby?: string;
}>();
const attrs = useAttrs();

const valueOf = (entry: TagEntry) =>
    typeof entry === "string" ? entry : entry.value;
const textOf = (entry: TagEntry) =>
    typeof entry === "string" ? entry : entry.label;
</script>

<template>
    <TagGroupRoot>
        <TagGroupLabel v-if="props.label">{{ props.label }}</TagGroupLabel>
        <TagGroupList :aria-label="props.ariaLabel" :aria-labelledby="props.ariaLabelledby">
            <TagGroupTag v-for="entry in props.tags" :key="valueOf(entry)" :value="valueOf(entry)">
                <TagGroupTagCell>
                    {{ textOf(entry) }}
                    <TagGroupRemoveButton v-if="attrs.onRemove" :aria-label="`Remove ${textOf(entry)}`" />
                </TagGroupTagCell>
            </TagGroupTag>
        </TagGroupList>
    </TagGroupRoot>
</template>
