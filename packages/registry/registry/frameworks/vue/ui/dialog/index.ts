import { Dialog as DialogPrimitive } from "@fragiola/primitives-vue/dialog";
import { createLayerParts } from "#/families/layer/parts";
import Content from "./dialog-content.vue";
import Portal from "./dialog-portal.vue";
import Root from "./dialog-root.vue";
import Trigger from "./dialog-trigger.vue";

// Dialog — a modal layer, in Vue (React's: ui/dialog.tsx, which says why the
// panel is centred by a grid wrapper and never by the backdrop). It consumes
// the `layer` family through createLayerParts and declares only Root,
// Trigger, Portal and the centred Content. Title wears Text.Heading (h2),
// Description Text.Paragraph, both keeping the primitive's a11y wiring.
const parts = createLayerParts(DialogPrimitive);

export const Dialog = {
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
