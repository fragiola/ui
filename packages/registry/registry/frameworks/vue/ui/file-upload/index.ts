import ClearTrigger from "./file-upload-clear-trigger.vue";
import Dropzone from "./file-upload-dropzone.vue";
import DropzoneIcon from "./file-upload-dropzone-icon.vue";
import HiddenInput from "./file-upload-hidden-input.vue";
import Item from "./file-upload-item.vue";
import ItemDeleteTrigger from "./file-upload-item-delete-trigger.vue";
import ItemError from "./file-upload-item-error.vue";
import ItemGroup from "./file-upload-item-group.vue";
import ItemIcon from "./file-upload-item-icon.vue";
import ItemName from "./file-upload-item-name.vue";
import ItemPreview from "./file-upload-item-preview.vue";
import ItemPreviewImage from "./file-upload-item-preview-image.vue";
import ItemSizeText from "./file-upload-item-size-text.vue";
import ItemText from "./file-upload-item-text.vue";
import Label from "./file-upload-label.vue";
import Root from "./file-upload-root.vue";
import TemplateSimple from "./file-upload-template-simple.vue";
import Trigger from "./file-upload-trigger.vue";

// FileUpload — a form control holding a list of files, in Vue (React's:
// ui/file-upload.tsx, spec/file-upload.md): picked in the browser's dialog,
// dropped or pasted on the Dropzone; each new file is checked (`accept`,
// `max-files`, `min-file-size`, `max-file-size`, `validate`) into the value
// or the rejected list; the hidden file input submits the accepted files. It
// does not upload: the app sends the files and shows their progress.
// Primitives-backed: Fragiola Primitives' FileUpload. The look is the `file`
// family's.

export const FileUpload = {
    Root,
    Label,
    Dropzone,
    DropzoneIcon,
    Trigger,
    HiddenInput,
    ItemGroup,
    Item,
    ItemPreview,
    ItemPreviewImage,
    ItemIcon,
    ItemText,
    ItemName,
    ItemSizeText,
    ItemError,
    ItemDeleteTrigger,
    ClearTrigger,
    Template: { Simple: TemplateSimple },
};
