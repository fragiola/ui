<script lang="ts">
import type { AsProp } from "@fragiola/primitives-vue/render";
import { defineComponent, type HTMLAttributes, inject, type PropType } from "vue";
import { toast as family } from "#/families/toast";
import { renderPart } from "#/lib/base";
import { cn } from "#/lib/cn";
import { ToastBehindKey } from "./toast-root.vue";

// Content — the card's row (icon, body, close). A plain element through
// renderPart, so it takes `as` and the `#render` slot as Base UI's Content
// takes `render`; `data-behind` marks a toast behind the frontmost one.
export default defineComponent({
    name: "ToastContent",
    inheritAttrs: false,
    props: {
        as: [String, Object, Function] as PropType<AsProp>,
        class: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
    },
    setup(props, { attrs, slots }) {
        const behind = inject(ToastBehindKey, () => false);
        return () =>
            renderPart(
                "div",
                { attrs, slots },
                props.as,
                {},
                {
                    "data-slot": "toast-content",
                    "data-behind": behind() ? "" : undefined,
                    class: cn(family.content(), props.class),
                },
            );
    },
});
</script>
