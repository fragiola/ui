<script setup lang="ts">
import { Link as LinkPrimitive } from "@fragiola/primitives-vue/link";
import type { HTMLAttributes } from "vue";
import { LINK_TEXT } from "#/atoms/text";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Link — Fragiola Primitives' Link with Text.Link's look (`LINK_TEXT`). Its
// `current` and `disabled` fall through to the primitive, which declares
// them as booleans (`<Link current>`); a router's link goes through `as`
// (`:as="RouterLink" to="/docs"`) or the `#render` slot, React's `render`.
// The current page keeps the underline in the text's colour and the label
// weight; a disabled link is the foundation's `disabled`.
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
    <LinkPrimitive
        data-slot="link"
        :class="
            cn(
                LINK_TEXT,
                foundation.disabled(),
                'data-current:font-medium data-current:decoration-current',
                props.class,
            )
        "
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope ?? {}" />
        </template>
    </LinkPrimitive>
</template>
