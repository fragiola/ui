<script setup lang="ts">
import { computed, useAttrs } from "vue";
import Area from "./editable-area.vue";
import CancelTrigger from "./editable-cancel-trigger.vue";
import EditTrigger from "./editable-edit-trigger.vue";
import Input from "./editable-input.vue";
import Preview from "./editable-preview.vue";
import Root from "./editable-root.vue";
import SubmitTrigger from "./editable-submit-trigger.vue";

// Template.Simple — the common editable: the Area with its Preview and
// Input, then an EditTrigger ("Edit"), a SubmitTrigger ("Save") and a
// CancelTrigger ("Cancel"). Every Root prop and listener is forwarded, the
// `class` to the root; `aria-label` and `aria-labelledby` name the Input (a
// `<label for>` names it through the Root's `id`).
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
const rootAttrs = computed(() => {
    const { "aria-label": _label, "aria-labelledby": _labelledBy, ...rest } = attrs;
    return rest;
});
</script>

<template>
    <Root v-bind="rootAttrs">
        <Area>
            <Preview />
            <Input :aria-label="attrs['aria-label']" :aria-labelledby="attrs['aria-labelledby']" />
        </Area>
        <EditTrigger aria-label="Edit" />
        <SubmitTrigger aria-label="Save" />
        <CancelTrigger aria-label="Cancel" />
    </Root>
</template>
