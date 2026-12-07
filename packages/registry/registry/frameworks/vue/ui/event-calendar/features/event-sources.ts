// The event sources feature (`@fragiola/calendar-vue/event-sources`) has no
// part, in Vue as in React (ui/event-calendar/features/event-sources.tsx):
// its state is the model's (`is("event-source-loading")`). The layer shows
// it with the registry's Spinner. Only this file's part reads the entry
// (its type: the feature itself is the app's to install).

export { default as Loading } from "./event-calendar-loading.vue";
