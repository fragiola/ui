import Icon from "./drop-zone-icon.vue";
import Root from "./drop-zone-root.vue";
import TemplateSimple from "./drop-zone-template-simple.vue";

// DropZone — a target files are dropped on, pasted on (Ctrl or Cmd+V) or
// picked for in the browser's dialog, which a press opens, in Vue (React's:
// ui/drop-zone.tsx, spec/drop-zone.md). It reports the accepted and the
// rejected files (`@file-drop`) and announces the app's `announcement`. It
// keeps no files: a list and a form value are a FileUpload.
// Primitives-backed: Fragiola Primitives' DropZone. The look is the `file`
// family's.

export const DropZone = {
    Root,
    Icon,
    Template: { Simple: TemplateSimple },
};
