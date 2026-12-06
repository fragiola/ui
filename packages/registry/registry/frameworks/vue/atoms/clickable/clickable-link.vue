<script lang="ts">
import type { AsProp } from "@fragiola/primitives-vue/render";
import { defineComponent, type HTMLAttributes, type PropType } from "vue";
import { renderPart } from "#/lib/base";
import { cn } from "#/lib/cn";
import { clickable } from "./variants";

// Clickable.Link: a plain `<a>` with Clickable's surface. A router's link goes
// through `as` (`:as="RouterLink" to="/docs"`) or the `#render` slot, Vue's
// `render` (Fragiola Primitives' renderPart): the project's one polymorphism
// mechanism, as `render` is React's.
// The runtime props (this part renders through renderPart, Vue's `render`,
// from a render function).
const props = {
    variant: String as PropType<"solid" | "ghost" | "outline" | "icon">,
    size: String as PropType<"xs" | "sm" | "md">,
    shape: String as PropType<"auto" | "square">,
    disabled: Boolean,
    as: [String, Object, Function] as PropType<AsProp>,
    class: [String, Array, Object] as PropType<HTMLAttributes["class"]>,
};

export default defineComponent({
    name: "ClickableLink",
    inheritAttrs: false,
    props,
    setup(props, { attrs, slots }) {
        return () =>
            renderPart("a", { attrs, slots }, props.as, {}, {
                class: cn(
                    clickable({
                        variant: props.variant,
                        size: props.size,
                        shape: props.shape,
                        disabled: props.disabled || undefined,
                    }),
                    props.class,
                ),
            });
    },
});
</script>
