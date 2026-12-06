<script setup lang="ts">
import ClipboardControl from "./clipboard-control.vue";
import ClipboardInput from "./clipboard-input.vue";
import ClipboardRoot from "./clipboard-root.vue";
import ClipboardTrigger from "./clipboard-trigger.vue";

// Template.Simple — the common clipboard: the read-only value in the
// field's box with an icon Trigger at its inline end ("Copy", a check while
// copied), announcing "Copied to clipboard". Every Root prop falls through;
// `class` goes to the row. `id` and `aria-label` go to the value's input, so
// a label's `for` or the `aria-label` names it (the Trigger is "Copy").
const props = withDefaults(
    defineProps<{
        value: string;
        id?: string;
        ariaLabel?: string;
        announcement?: string;
    }>(),
    { announcement: "Copied to clipboard" },
);
</script>

<template>
    <ClipboardRoot :value="props.value" :announcement="props.announcement">
        <ClipboardControl>
            <ClipboardInput :id="props.id" :aria-label="props.ariaLabel" />
            <ClipboardTrigger aria-label="Copy" />
        </ClipboardControl>
    </ClipboardRoot>
</template>
