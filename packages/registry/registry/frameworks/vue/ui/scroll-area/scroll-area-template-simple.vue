<script setup lang="ts">
import ScrollAreaContent from "./scroll-area-content.vue";
import ScrollAreaCorner from "./scroll-area-corner.vue";
import ScrollAreaRoot from "./scroll-area-root.vue";
import ScrollAreaScrollbar from "./scroll-area-scrollbar.vue";
import ScrollAreaViewport from "./scroll-area-viewport.vue";

// Template.Simple — the common box: a viewport, its content and both
// scrollbars. `aria-label` names the viewport as a region, when the content
// needs a name. The consumer's class falls through to the Root, which
// merges it.
const props = defineProps<{ ariaLabel?: string }>();
</script>

<template>
    <ScrollAreaRoot>
        <ScrollAreaViewport v-bind="props.ariaLabel ? { role: 'region', 'aria-label': props.ariaLabel } : {}">
            <ScrollAreaContent><slot /></ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar orientation="vertical" />
        <ScrollAreaScrollbar orientation="horizontal" />
        <ScrollAreaCorner />
    </ScrollAreaRoot>
</template>
