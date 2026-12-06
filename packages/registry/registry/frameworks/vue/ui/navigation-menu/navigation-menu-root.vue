<script setup lang="ts">
import {
    type ChangeDetails,
    NavigationMenu as NavigationMenuPrimitive,
} from "@fragiola/primitives-vue/navigation-menu";
import { computed, type HTMLAttributes, provide, ref } from "vue";
import { cn } from "#/lib/cn";

// Root — holds the open value (`v-model:value`, or `default-value`) so its
// Links can close the menu: a Link with `close-on-click` closes it when
// pressed (Base UI's prop, which Fragiola Primitives' Link has not), the
// same on every base. `delay`, `close-delay` and `orientation` fall through.
const props = withDefaults(
    defineProps<{
        value?: string | null;
        defaultValue?: string | null;
        class?: HTMLAttributes["class"];
    }>(),
    { value: undefined, defaultValue: null },
);
const emit = defineEmits<{
    "update:value": [value: string | null];
    valueChange: [value: string | null, details: ChangeDetails];
}>();

const own = ref(props.defaultValue);
const current = computed(() =>
    props.value !== undefined ? props.value : own.value,
);
function change(next: string | null, details: ChangeDetails) {
    if (props.value === undefined) own.value = next;
    emit("update:value", next);
    emit("valueChange", next, details);
}
provide(Symbol.for("fragiola.navigation-menu.close"), (event: Event) =>
    change(null, { reason: "item-press", event }),
);
</script>

<template>
    <NavigationMenuPrimitive.Root
        data-slot="navigation-menu"
        :class="cn('flex flex-col gap-2', props.class)"
        :value="current"
        @value-change="change"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </NavigationMenuPrimitive.Root>
</template>
