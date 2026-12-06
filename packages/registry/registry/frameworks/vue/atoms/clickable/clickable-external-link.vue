<script lang="ts">
import type { AsProp } from "@fragiola/primitives-vue/render";
import { defineComponent, type HTMLAttributes, type PropType } from "vue";
import { renderPart } from "#/lib/base";
import { cn } from "#/lib/cn";
import { clickable } from "./variants";

// Clickable.ExternalLink: Clickable.Link with the outbound defaults
// (`target="_blank"`, `rel="noreferrer noopener"`), which `target` and `rel`
// override. A separate part, not a prop: it differs in defaults and
// semantics, not in appearance.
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
    name: "ClickableExternalLink",
    inheritAttrs: false,
    props: {
        ...props,
        target: { type: String, default: "_blank" },
        rel: { type: String, default: "noreferrer noopener" },
    },
    setup(props, { attrs, slots }) {
        return () =>
            renderPart("a", { attrs, slots }, props.as, {}, {
                target: props.target,
                rel: props.rel,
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
