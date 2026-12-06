import { AlertDialog as AlertDialogPrimitive } from "@fragiola/primitives-vue/alert-dialog";
import { createLayerParts } from "#/families/layer/parts";
import Content from "./alert-dialog-content.vue";
import Portal from "./alert-dialog-portal.vue";
import Root from "./alert-dialog-root.vue";
import Trigger from "./alert-dialog-trigger.vue";

// AlertDialog, in Vue (React's: ui/alert-dialog.tsx): the proof that `layer`
// is a family. It declares only what differs from the dialog: the primitive
// namespace and no close button. The action/cancel pair is Clickable.Button
// in the footer; a destructive confirmation is `class="palette-danger"` on
// the action, never a variant or a tone prop.
const parts = createLayerParts(AlertDialogPrimitive);

export const AlertDialog = {
    Root,
    Trigger,
    Portal,
    Backdrop: parts.Backdrop,
    Content,
    Header: parts.Header,
    Body: parts.Body,
    Footer: parts.Footer,
    Title: parts.Title,
    Description: parts.Description,
    Close: parts.Close,
};
