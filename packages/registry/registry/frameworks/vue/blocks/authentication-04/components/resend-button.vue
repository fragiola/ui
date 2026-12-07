<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Clickable } from "#/atoms/clickable";
import { RESEND_SECONDS } from "#/blocks/authentication-04/data";

// Another code, once the countdown has run out: the button stays disabled
// and says how long is left, then sends a code and starts again. The
// countdown is not a live region: a second-by-second announcement would
// drown everything else; the button's name says it when it is reached.
// Remount it (a new `key`) to start the countdown over. A press emits
// `resend` (React's `onResend`).
const emit = defineEmits<{ resend: [] }>();
const left = ref(RESEND_SECONDS);
watch(
    left,
    (seconds, _, onCleanup) => {
        if (seconds === 0) return;
        const timer = setTimeout(() => {
            left.value = seconds - 1;
        }, 1000);
        onCleanup(() => clearTimeout(timer));
    },
    { immediate: true },
);
const clock = computed(() => `0:${String(left.value).padStart(2, "0")}`);

function resend() {
    emit("resend");
    left.value = RESEND_SECONDS;
}
</script>

<template>
    <Clickable.Button type="button" variant="ghost" size="sm" :disabled="left > 0" @click="resend">
        <span v-if="left > 0" class="tabular-nums">Resend code in {{ clock }}</span>
        <template v-else>Resend code</template>
    </Clickable.Button>
</template>
