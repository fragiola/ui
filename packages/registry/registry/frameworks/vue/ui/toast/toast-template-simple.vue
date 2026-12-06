<script setup lang="ts">
import { Toast as ToastPrimitive } from "@fragiola/primitives-vue/toast";
import type { ToastData } from "./index";
import ToastActions from "./toast-actions.vue";
import ToastAction from "./toast-action.vue";
import ToastBody from "./toast-body.vue";
import ToastClose from "./toast-close.vue";
import ToastContent from "./toast-content.vue";
import ToastDescription from "./toast-description.vue";
import ToastIcon from "./toast-icon.vue";
import ToastRoot from "./toast-root.vue";
import ToastTitle from "./toast-title.vue";
import ToastViewport from "./toast-viewport.vue";

// Template.Simple — the whole stack: every toast of the Provider's queue, in
// the Viewport, with the icon, its palette and one action taken from the
// toast's `data` (ToastData). Pressing the action also closes the toast.
// The consumer's class falls through to the Viewport, which merges it.
const props = withDefaults(
    defineProps<{ ariaLabel?: string }>(),
    { ariaLabel: "Notifications" },
);
const { toasts, close } = ToastPrimitive.useToastManager<ToastData>();
</script>

<template>
    <ToastViewport :aria-label="props.ariaLabel">
        <ToastRoot v-for="toast in toasts" :key="toast.id" :toast="toast">
            <ToastContent>
                <ToastIcon v-if="toast.data?.icon" v-bind="{ class: toast.data.palette }">
                    <component :is="toast.data.icon" />
                </ToastIcon>
                <ToastBody>
                    <ToastTitle v-if="toast.title" />
                    <ToastDescription v-if="toast.description" />
                    <ToastActions v-if="toast.data?.action">
                        <ToastAction
                            @click="
                                toast.data.action.onClick?.();
                                close(toast.id);
                            "
                        >
                            {{ toast.data.action.label }}
                        </ToastAction>
                    </ToastActions>
                </ToastBody>
                <ToastClose />
            </ToastContent>
        </ToastRoot>
    </ToastViewport>
</template>
