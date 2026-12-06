<script setup lang="ts">
import TagsInputClearTrigger from "./tags-input-clear-trigger.vue";
import TagsInputControl from "./tags-input-control.vue";
import TagsInputInput from "./tags-input-input.vue";
import TagsInputRoot from "./tags-input-root.vue";
import TagsInputTag from "./tags-input-tag.vue";
import TagsInputTagInput from "./tags-input-tag-input.vue";
import TagsInputTagRemove from "./tags-input-tag-remove.vue";
import TagsInputTagText from "./tags-input-tag-text.vue";

// Template.Simple — the common tags input: every tag with its remove button
// ("Remove <tag>"), and its in-place edit with `editable`, then the Input and
// a ClearTrigger ("Clear tags"). Every Root prop and `v-model:value` falls
// through; `class` goes to the box. `id`, `aria-label` and `aria-labelledby`
// name the Input, the labelled control (a `<label for>` the `id`).
const props = defineProps<{
    placeholder?: string;
    id?: string;
    ariaLabel?: string;
    ariaLabelledby?: string;
    editable?: boolean;
}>();
</script>

<template>
    <TagsInputRoot v-slot="{ value }" :editable="props.editable">
        <TagsInputControl>
            <!-- duplicates may be allowed: a tag's place is its identity -->
            <TagsInputTag v-for="(tag, index) in value" :key="index" :index="index">
                <TagsInputTagText>{{ tag }}</TagsInputTagText>
                <TagsInputTagRemove :aria-label="`Remove ${tag}`" />
                <TagsInputTagInput v-if="props.editable" aria-label="Edit tag" />
            </TagsInputTag>
            <TagsInputInput
                :id="props.id"
                :aria-label="props.ariaLabel"
                :aria-labelledby="props.ariaLabelledby"
                :placeholder="props.placeholder"
            />
        </TagsInputControl>
        <TagsInputClearTrigger aria-label="Clear tags" />
    </TagsInputRoot>
</template>
