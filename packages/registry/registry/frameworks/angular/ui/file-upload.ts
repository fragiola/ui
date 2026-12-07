import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, Directive, inject, input } from "@angular/core";
import {
    FileUploadClearTrigger as FileUploadClearTriggerPrimitive,
    FileUploadDropzone as FileUploadDropzonePrimitive,
    FileUploadHiddenInput as FileUploadHiddenInputPrimitive,
    FileUploadItemDeleteTrigger as FileUploadItemDeleteTriggerPrimitive,
    FileUploadItemGroup as FileUploadItemGroupPrimitive,
    FileUploadItemName as FileUploadItemNamePrimitive,
    FileUploadItemPreviewImage as FileUploadItemPreviewImagePrimitive,
    FileUploadItemPreview as FileUploadItemPreviewPrimitive,
    FileUploadItem as FileUploadItemPrimitive,
    FileUploadItemSizeText as FileUploadItemSizeTextPrimitive,
    FileUploadLabel as FileUploadLabelPrimitive,
    FileUploadRoot as FileUploadRootPrimitive,
    FileUploadTrigger as FileUploadTriggerPrimitive,
} from "@fragiola/primitives-angular/file-upload";
import { LucideCloudUpload, LucideFile, LucideTrash2 } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { field } from "#/families/field";
import { file } from "#/families/file";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// FileUpload — a form control holding a list of files (spec/file-upload.md),
// in Angular (React's: ui/file-upload.tsx, which lists each part's look, the
// `file` family's). Files are picked in the browser's dialog (the Trigger,
// the Label, the Dropzone), dropped or pasted on the Dropzone; each new file
// is checked (`accept`, `maxFiles`, `minFileSize`, `maxFileSize`,
// `validate`) into the value or the rejected list; the hidden file input
// submits the accepted files with the form. It does not upload: the app
// sends the files. Primitives-backed: Fragiola Primitives' FileUpload.
//
//   <div fuiFileUploadRoot #upload="fuiFileUploadRoot" [(value)]="files" [maxFiles]="5">
//     <label fuiFileUploadLabel>Attachments</label>
//     <div fuiFileUploadDropzone>
//       <span fuiFileUploadDropzoneIcon></span>          an upload cloud unless it has content
//       <div fuiFileUploadItemText>…</div>
//     </div>
//     <button fuiFileUploadTrigger>Choose files</button>
//     <input fuiFileUploadHiddenInput />
//     <ul fuiFileUploadItemGroup>
//       @for (f of upload.state().value; track f) {        React's render function: the Root's state
//         <li fuiFileUploadItem [file]="f">                palette-danger when rejected
//           <div fuiFileUploadItemPreview><img fuiFileUploadItemPreviewImage alt="" /></div>
//           <span fuiFileUploadItemIcon></span>          a file icon unless it has content
//           <div fuiFileUploadItemText>
//             <span fuiFileUploadItemName></span>         written by the primitive
//             <span fuiFileUploadItemSizeText></span>     written by the primitive
//             <span fuiFileUploadItemError>…</span>
//           </div>
//           <button fuiFileUploadItemDeleteTrigger aria-label="Delete …"></button>   a bin unless it has content
//         </li>
//       }
//     </ul>
//     <button fuiFileUploadClearTrigger>Clear</button>
//   </div>
//
// ItemPreview renders only for a file of its `type` ("image/*" by default):
// its primitive is structural, so it is a component whose host is
// `display: contents` and whose template holds the preview's element.
// React's `FileUpload.Template.Simple` is FileUploadTemplateSimple, a
// component on the consumer's element, which is the Root, with `label` and
// `hint`. The parts are the FILE_UPLOAD array (frameworks.ts, IDIOMS).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class FileUploadPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Fragiola Primitives' FileUpload Root, with its inputs and outputs. */
const ROOT = {
    directive: FileUploadRootPrimitive,
    inputs: [
        "value",
        "defaultValue",
        "accept",
        "maxFiles",
        "minFileSize",
        "maxFileSize",
        "validate",
        "name",
        "required",
        "disabled",
        "capture",
        "id",
        "locale",
        "announcement",
    ],
    outputs: ["valueChange", "valueChangeDetails", "fileReject"],
};

/** The Root: a column of the Label, the Dropzone and the list. */
@Directive({
    selector: "[fuiFileUploadRoot]",
    exportAs: "fuiFileUploadRoot",
    hostDirectives: [ROOT],
    host: { "data-slot": "file-upload", "[class]": "classes()" },
})
export class FileUploadRoot extends FileUploadPart {
    protected readonly own = "flex w-full flex-col gap-3";
    /** The files and the rejected ones, for the consumer's template (React's render function). */
    readonly state = inject(FileUploadRootPrimitive).state;
}

/** Names the group (`field.label`'s type); a press opens the dialog. */
@Directive({
    selector: "[fuiFileUploadLabel]",
    hostDirectives: [FileUploadLabelPrimitive],
    host: { "data-slot": "file-upload-label", "[class]": "classes()" },
})
export class FileUploadLabel extends FileUploadPart {
    protected readonly own = cn(field.label(), "text-sm");
}

/** The Drop Zone's target (`file.dropZone`): the dashed `ring` drop outline while files are dragged over it. */
@Directive({
    selector: "[fuiFileUploadDropzone]",
    hostDirectives: [FileUploadDropzonePrimitive],
    host: { "data-slot": "file-upload-dropzone", "[class]": "classes()" },
})
export class FileUploadDropzone extends FileUploadPart {
    protected readonly own = file.dropZone();
}

/** The Dropzone's featured icon (`file.icon`), an upload cloud by default. */
@Component({
    selector: "[fuiFileUploadDropzoneIcon]",
    imports: [LucideCloudUpload],
    host: {
        "data-slot": "file-upload-dropzone-icon",
        "aria-hidden": "true",
        "[class]": "classes()",
    },
    template: `<ng-content><svg lucideCloudUpload></svg></ng-content>`,
})
export class FileUploadDropzoneIcon extends FileUploadPart {
    protected readonly own = file.icon();
}

/** An outline Clickable that opens the dialog. */
@Directive({
    selector: "[fuiFileUploadTrigger]",
    hostDirectives: [FileUploadTriggerPrimitive],
    host: { "data-slot": "file-upload-trigger", "[class]": "classes()" },
})
export class FileUploadTrigger extends FileUploadPart {
    protected readonly own = cn(
        clickable({ variant: "outline", size: "sm" }),
        foundation.disabled(),
    );
}

/** The form's file input, visually hidden by the primitive. */
@Directive({
    selector: "[fuiFileUploadHiddenInput]",
    hostDirectives: [FileUploadHiddenInputPrimitive],
    host: { "data-slot": "file-upload-hidden-input" },
})
export class FileUploadHiddenInput {}

/** The list (`file.list`). */
@Directive({
    selector: "[fuiFileUploadItemGroup]",
    hostDirectives: [FileUploadItemGroupPrimitive],
    host: { "data-slot": "file-upload-item-group", "[class]": "classes()" },
})
export class FileUploadItemGroup extends FileUploadPart {
    protected readonly own = file.list();
}

/**
 * One file, a control box (`file.item`). A palette is a plain class, which
 * a variant cannot switch: a rejected file adds `palette-danger` from its
 * state (`file.rejected`), a red stroke with red text.
 */
@Directive({
    selector: "[fuiFileUploadItem]",
    hostDirectives: [{ directive: FileUploadItemPrimitive, inputs: ["file"] }],
    host: { "data-slot": "file-upload-item", "[class]": "itemClasses()" },
})
export class FileUploadItem {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly #primitive = inject(FileUploadItemPrimitive);
    protected readonly itemClasses = computed(() =>
        cn(
            file.item(),
            this.#primitive.state().rejected && file.rejected(),
            this.userClass(),
        ),
    );
}

/** An image's thumbnail (`file.preview`), rendered only for a file of its `type` ("image/*" by default). */
@Component({
    selector: "[fuiFileUploadItemPreview]",
    imports: [FileUploadItemPreviewPrimitive],
    host: { class: "contents" },
    template: `<div *fileUploadItemPreview="type()" data-slot="file-upload-item-preview" [class]="classes()"><ng-content /></div>`,
})
export class FileUploadItemPreview extends FileUploadPart {
    readonly type = input<string>();
    protected readonly own = file.preview();
}

/** The image (`file.image`); give it an `alt`. */
@Directive({
    selector: "[fuiFileUploadItemPreviewImage]",
    hostDirectives: [FileUploadItemPreviewImagePrimitive],
    host: {
        "data-slot": "file-upload-item-preview-image",
        "[class]": "classes()",
    },
})
export class FileUploadItemPreviewImage extends FileUploadPart {
    protected readonly own = file.image();
}

/** The type icon for any other file, the preview's square; a file icon by default. */
@Component({
    selector: "[fuiFileUploadItemIcon]",
    imports: [LucideFile],
    host: {
        "data-slot": "file-upload-item-icon",
        "aria-hidden": "true",
        "[class]": "classes()",
    },
    template: `<ng-content><svg lucideFile></svg></ng-content>`,
})
export class FileUploadItemIcon extends FileUploadPart {
    protected readonly own = file.preview();
}

/** The name and the size beside the preview (`file.text`). */
@Directive({
    selector: "[fuiFileUploadItemText]",
    host: { "data-slot": "file-upload-item-text", "[class]": "classes()" },
})
export class FileUploadItemText extends FileUploadPart {
    protected readonly own = file.text();
}

/** The file's name (`file.name`), written by the primitive. */
@Directive({
    selector: "[fuiFileUploadItemName]",
    hostDirectives: [FileUploadItemNamePrimitive],
    host: { "data-slot": "file-upload-item-name", "[class]": "classes()" },
})
export class FileUploadItemName extends FileUploadPart {
    protected readonly own = file.name();
}

/** Its size in the locale's units (`file.meta`), written by the primitive. */
@Directive({
    selector: "[fuiFileUploadItemSizeText]",
    hostDirectives: [FileUploadItemSizeTextPrimitive],
    host: {
        "data-slot": "file-upload-item-size-text",
        "[class]": "classes()",
    },
})
export class FileUploadItemSizeText extends FileUploadPart {
    protected readonly own = file.meta();
}

/** A rejected file's reason, in place of its size (`file.meta`, red by the Item's palette). */
@Directive({
    selector: "[fuiFileUploadItemError]",
    host: { "data-slot": "file-upload-item-error", "[class]": "classes()" },
})
export class FileUploadItemError extends FileUploadPart {
    protected readonly own = file.meta();
}

/** A ghost square Clickable that removes the file, a bin by default; name it. */
@Component({
    selector: "[fuiFileUploadItemDeleteTrigger]",
    imports: [LucideTrash2],
    hostDirectives: [FileUploadItemDeleteTriggerPrimitive],
    host: {
        "data-slot": "file-upload-item-delete-trigger",
        "[class]": "classes()",
    },
    template: `<ng-content><svg lucideTrash2></svg></ng-content>`,
})
export class FileUploadItemDeleteTrigger extends FileUploadPart {
    protected readonly own = cn(
        clickable({ variant: "ghost", shape: "square", size: "sm" }),
        foundation.disabled(),
        foundation.secondary(),
        "shrink-0",
    );
}

/** A ghost Clickable that removes every file, hidden while there is none. */
@Directive({
    selector: "[fuiFileUploadClearTrigger]",
    hostDirectives: [FileUploadClearTriggerPrimitive],
    host: { "data-slot": "file-upload-clear-trigger", "[class]": "classes()" },
})
export class FileUploadClearTrigger extends FileUploadPart {
    protected readonly own = cn(
        clickable({ variant: "ghost", size: "sm" }),
        foundation.disabled(),
        "self-start",
    );
}

/** A rejection's first reason, in English. */
const REASONS: Record<string, string> = {
    "invalid-type": "This file type is not accepted.",
    "too-large": "This file is too large.",
    "too-small": "This file is too small.",
    "too-many": "Too many files.",
};

/**
 * The common file upload: the Label (`label`), the Dropzone with its icon,
 * "Click to upload or drag and drop" and `hint`, the hidden input, and every
 * file (accepted, then rejected with its reason in English) with its delete
 * button ("Delete <name>"). Its element is the Root (every Root input and
 * output, `class` on the root).
 */
@Component({
    selector: "[fuiFileUploadTemplateSimple]",
    imports: [
        NgTemplateOutlet,
        FileUploadLabel,
        FileUploadDropzone,
        FileUploadDropzoneIcon,
        FileUploadHiddenInput,
        FileUploadItemGroup,
        FileUploadItem,
        FileUploadItemPreview,
        FileUploadItemPreviewImage,
        FileUploadItemIcon,
        FileUploadItemText,
        FileUploadItemName,
        FileUploadItemSizeText,
        FileUploadItemError,
        FileUploadItemDeleteTrigger,
    ],
    hostDirectives: [ROOT],
    host: { "data-slot": "file-upload", "[class]": "classes()" },
    template: `
        @if (label()) {
            <label fuiFileUploadLabel>{{ label() }}</label>
        }
        <div fuiFileUploadDropzone>
            <span fuiFileUploadDropzoneIcon></span>
            <div fuiFileUploadItemText>
                <span [class]="labelText">Click to upload or drag and drop</span>
                @if (hint()) {
                    <span [class]="meta">{{ hint() }}</span>
                }
            </div>
        </div>
        <input fuiFileUploadHiddenInput />
        @if (state().value.length + state().rejectedFiles.length) {
            <ul fuiFileUploadItemGroup>
                @for (item of state().value; track item) {
                    <ng-container *ngTemplateOutlet="row; context: { $implicit: item }" />
                }
                @for (rejection of state().rejectedFiles; track rejection.file) {
                    <ng-container
                        *ngTemplateOutlet="row; context: { $implicit: rejection.file, reasons: rejection.reasons }"
                    />
                }
            </ul>
        }

        <ng-template #row let-item let-reasons="reasons">
            <li fuiFileUploadItem [file]="item">
                @if (isImage(item)) {
                    <div fuiFileUploadItemPreview>
                        <img fuiFileUploadItemPreviewImage alt="" />
                    </div>
                } @else {
                    <span fuiFileUploadItemIcon></span>
                }
                <div fuiFileUploadItemText>
                    <span fuiFileUploadItemName></span>
                    @if (reasons) {
                        <span fuiFileUploadItemError>{{ reasonText(reasons) }}</span>
                    } @else {
                        <span fuiFileUploadItemSizeText></span>
                    }
                </div>
                <button fuiFileUploadItemDeleteTrigger [attr.aria-label]="'Delete ' + item.name"></button>
            </li>
        </ng-template>
    `,
})
export class FileUploadTemplateSimple extends FileUploadPart {
    readonly label = input<string>();
    readonly hint = input<string>();
    protected readonly own = "flex w-full flex-col gap-3";
    protected readonly labelText = file.label();
    protected readonly meta = file.meta();
    protected readonly state = inject(FileUploadRootPrimitive).state;

    protected isImage(item: File): boolean {
        return item.type.startsWith("image/");
    }

    protected reasonText(reasons: readonly string[]): string {
        const reason = reasons[0] ?? "";
        return REASONS[reason] ?? reason;
    }
}

/** FileUpload's directives and components, for a component's `imports`. */
export const FILE_UPLOAD = [
    FileUploadRoot,
    FileUploadLabel,
    FileUploadDropzone,
    FileUploadDropzoneIcon,
    FileUploadTrigger,
    FileUploadHiddenInput,
    FileUploadItemGroup,
    FileUploadItem,
    FileUploadItemPreview,
    FileUploadItemPreviewImage,
    FileUploadItemIcon,
    FileUploadItemText,
    FileUploadItemName,
    FileUploadItemSizeText,
    FileUploadItemError,
    FileUploadItemDeleteTrigger,
    FileUploadClearTrigger,
    FileUploadTemplateSimple,
] as const;
