import { h, type VNode } from "vue";
import { fieldLabel } from "#/blocks/data-04/data";
import { PivotTable } from "#/ui/pivot-table";

// What follows the pointer while a field is dragged: its chip. React's
// field-list.tsx exports it beside FieldList; an SFC exports only its
// component, so it lives here. Called from DragPreview's `#render` slot:
//
//   <PivotTable.DragPreview>
//       <template #render="{ props, state }">
//           <component :is="renderPreview(props, state)" />
//       </template>
//   </PivotTable.DragPreview>
export function renderPreview(
    props: Record<string, unknown>,
    state: { readonly field: string },
): VNode {
    return h("div", props, [
        h(PivotTable.FieldLabel, null, () => fieldLabel(state.field)),
    ]);
}
