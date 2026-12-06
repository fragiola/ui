import { Toast as ToastPrimitive } from "@fragiola/primitives-vue/toast";
import type { Component } from "vue";
import Action from "./toast-action.vue";
import Actions from "./toast-actions.vue";
import Body from "./toast-body.vue";
import Close from "./toast-close.vue";
import Content from "./toast-content.vue";
import Description from "./toast-description.vue";
import Icon from "./toast-icon.vue";
import Provider from "./toast-provider.vue";
import Root from "./toast-root.vue";
import TemplateSimple from "./toast-template-simple.vue";
import Title from "./toast-title.vue";
import Viewport from "./toast-viewport.vue";

// Toast — brief notifications in a stack at the page's corner, in Vue
// (React's: ui/toast.tsx): announced to assistive technology, closed by
// their timer, a swipe, Escape or Close, and reached with F6. The queue
// lives outside the components (`Toast.createToastManager`, or the
// Provider's own, `Toast.useToastManager`). The look is the `toast` family:
// a neutral card whose status is the palette class on its Icon. Not
// promoted over fragiola.com's page: a toast is no modal layer.

/** What `Toast.Template.Simple` reads from a toast's `data`. */
export type ToastData = {
    /** The status mark, an icon component. */
    icon?: Component;
    /** The icon's palette class (`palette-green`, `palette-danger`, …). */
    palette?: string;
    /** One action under the text; pressing it also closes the toast. */
    action?: { label: string; onClick?: () => void };
};

export const Toast = {
    Provider,
    Viewport,
    Root,
    Content,
    Icon,
    Body,
    Title,
    Description,
    Actions,
    Action,
    Close,
    useToastManager: ToastPrimitive.useToastManager,
    createToastManager: ToastPrimitive.createToastManager,
    Template: { Simple: TemplateSimple },
};
