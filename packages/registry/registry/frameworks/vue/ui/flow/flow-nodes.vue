<script lang="ts">
import {
    type AnyTypes,
    Flow as FlowPrimitive,
    type FlowNode,
    type NodesState,
    type RenderSlotProps,
} from "@fragiola/flow-vue";
import { defineComponent, h, type SlotsType, type VNode } from "vue";

// Nodes — the nodes' layer: its default slot (`v-slot="{ node }"`) renders
// one node, usually a Node. No member: its class falls through.
//
// A render function, not a template: each node's slot is its own component
// in the package, kept while the slot stays the same function, so the
// consumer's slots are handed over as they are (a template's forwarding
// slot would be a new function at every render, re-rendering every node).
export default defineComponent({
    name: "FlowNodes",
    slots: Object as SlotsType<{
        default?: (scope: { node: FlowNode<AnyTypes> }) => VNode[];
        render?: (scope: RenderSlotProps<NodesState>) => VNode[];
    }>,
    setup(_, { slots }) {
        return () => h(FlowPrimitive.Nodes, { "data-slot": "flow-nodes" }, slots);
    },
});
</script>
