// The pieces the package leaves to the app, styled, in Vue (React's:
// ui/gantt/layout.tsx): the list's header in the scale (a column header per
// list column in the top scale row, the list's place in the others) and a
// task's name in its cell. None of them reads the model: they are markup
// the parts' slots place.
//
//   <Gantt.ScaleRow :index="index">
//       <template #start>
//           <Gantt.ListHeader v-if="index === 0">Task</Gantt.ListHeader>
//           <Gantt.ListSpacer v-else />
//       </template>
//       <template #default="{ cell }">…</template>
//   </Gantt.ScaleRow>

export { default as ListHeader } from "./gantt-list-header.vue";
export { default as ListSpacer } from "./gantt-list-spacer.vue";
export { default as TaskName } from "./gantt-task-name.vue";
