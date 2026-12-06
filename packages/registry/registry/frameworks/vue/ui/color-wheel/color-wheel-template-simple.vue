<script setup lang="ts">
import Root from "./color-wheel-root.vue";
import Thumb from "./color-wheel-thumb.vue";
import Track from "./color-wheel-track.vue";

// Template.Simple — the common wheel: the ring and its thumb. The thumb
// takes the name (`aria-label`, default "Hue", or `aria-labelledby`); every
// other Root attribute (`v-model:value`, `class`) falls through to the box.
const props = defineProps<{ ariaLabel?: string; ariaLabelledby?: string }>();
</script>

<template>
    <Root>
        <Track />
        <Thumb
            :aria-label="props.ariaLabelledby === undefined ? (props.ariaLabel ?? 'Hue') : props.ariaLabel"
            :aria-labelledby="props.ariaLabelledby"
        />
    </Root>
</template>
