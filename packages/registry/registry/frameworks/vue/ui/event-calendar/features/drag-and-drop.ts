// The drag and drop feature's part (`@fragiola/calendar-vue/drag-and-drop`,
// which `/resize` re-exports and `/external-drop` previews through), in Vue
// (React's: ui/event-calendar/features/drag-and-drop.tsx): where a moved,
// resized or dropped-in event would land, laid out as the event in a
// Column, a Week or the AllDayRow. Only this file's part imports the entry.

export { default as DragPreview } from "./event-calendar-drag-preview.vue";
