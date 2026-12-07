import type { ViewType } from "@fragiola/calendar-vue";

// The calendar's navigation, composed from the registry, in Vue (React's:
// ui/event-calendar/controls.tsx): Previous, Next and Today are outline
// Clickables rendered by the package's primitives — their command, and
// their `disabled` while the model cannot run it (outside `validRange`),
// are the package's. A ViewButton is a ghost Clickable, pressed
// (`aria-pressed`) while its view is shown. Each has an English name or
// label unless given a slot or an `aria-label` of the app's (the package
// writes no text). An `as` or a `#render` slot of the app's replaces the
// Clickable.
//
// The layer's own pieces sit beside them: the Toolbar that holds them, the
// view's Title (the package's title parts, as text) and the ViewSwitch,
// the registry's Segmented Control over the views.

/** A view the ViewSwitch offers: its type (and a `days` view's count) and its label. */
type ViewOption = {
    view: ViewType;
    /** a `days` view's number of days */
    days?: number | undefined;
    label: string;
};

export { default as Next } from "./event-calendar-next.vue";
export { default as Previous } from "./event-calendar-previous.vue";
export { default as Title } from "./event-calendar-title.vue";
export { default as Today } from "./event-calendar-today.vue";
export { default as Toolbar } from "./event-calendar-toolbar.vue";
export { default as ViewButton } from "./event-calendar-view-button.vue";
export { default as ViewSwitch } from "./event-calendar-view-switch.vue";
export type { ViewOption };
