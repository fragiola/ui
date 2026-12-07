<script lang="ts">
import {
    type AnyTypes,
    type EdgesState,
    Flow as FlowPrimitive,
    type FlowEdge,
    type RenderSlotProps,
} from "@fragiola/flow-vue";
import { defineComponent, h, type SlotsType, type VNode } from "vue";

// Edges — the edges' layer: its default slot (`v-slot="{ edge }"`) renders
// one edge, usually an Edge. No member: its class falls through.
//
// A render function, not a template: each edge's slot is its own component
// in the package, kept while the slot stays the same function, so the
// consumer's slots are handed over as they are (a template's forwarding
// slot would be a new function at every render, re-rendering every edge).
export default defineComponent({
    name: "FlowEdges",
    slots: Object as SlotsType<{
        default?: (scope: { edge: FlowEdge<AnyTypes> }) => VNode[];
        render?: (scope: RenderSlotProps<EdgesState>) => VNode[];
    }>,
    setup(_, { slots }) {
        return () => h(FlowPrimitive.Edges, { "data-slot": "flow-edges" }, slots);
    },
});
</script>
