import { Component, DestroyRef, inject, signal } from "@angular/core";
import { LucideRotateCw } from "@lucide/angular";
import { CLICKABLE } from "#/components/atoms/clickable";
import { FILE_UPLOAD } from "#/components/ui/file-upload";
import { PROGRESS } from "#/components/ui/progress";

// The app's side of an upload: FileUpload checks and holds the files, the
// app sends them. Here the transport is simulated: every new file climbs to
// 100% on a timer, and a file named "*-fail.*" fails, so each state shows.
type Upload = { progress: number; failed: boolean };

const keyOf = (file: File) => `${file.name}:${file.size}:${file.lastModified}`;

// A small image, so the seeded list shows a real thumbnail.
const HERO_ART =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#dbeafe"/><circle cx="28" cy="12" r="5" fill="#f59e0b"/><path d="M0 40 L14 20 L26 32 L32 26 L40 34 V40 Z" fill="#2563eb"/></svg>';

// Files already in the list when the page opens: one done, one uploading,
// one that failed (a real app would get them from its own state).
const SEEDED = [
    new File([new Uint8Array(1_800_000)], "brand-guidelines.pdf", {
        type: "application/pdf",
        lastModified: 1,
    }),
    new File([HERO_ART], "hero-art.svg", {
        type: "image/svg+xml",
        lastModified: 2,
    }),
    new File([new Uint8Array(96_000)], "pricing-fail.pdf", {
        type: "application/pdf",
        lastModified: 3,
    }),
];

const REASONS: Record<string, string> = {
    "invalid-type": "Only images and PDFs are accepted.",
    "too-large": "Larger than 5 MB.",
    "too-many": "Up to 5 files.",
};

// A project's attachments in the default look, after Untitled UI's file
// upload: a press, Enter or Space on the drop zone opens the dialog, files
// dropped on it are checked (images and PDFs, up to 5 MB, 5 files), and
// while files are dragged over it the zone shows the dashed `ring` drop
// outline. Each file is a row: its preview or icon, its name, the simulated
// upload's progress (a Progress, on the `track` family), "Complete", or the
// error, which is `palette-danger` (a rejected file by its state, a failed
// upload by its class) with a retry. The delete button removes a file and
// moves the focus on.
@Component({
    selector: "example-file-upload",
    imports: [CLICKABLE, FILE_UPLOAD, LucideRotateCw, PROGRESS],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div
                fuiFileUploadRoot
                #upload="fuiFileUploadRoot"
                name="attachments"
                class="max-w-md"
                [(value)]="files"
                [accept]="accept"
                [maxFiles]="5"
                [maxFileSize]="5_000_000"
                [announcement]="announce"
            >
                <label fuiFileUploadLabel>Attachments</label>
                <div fuiFileUploadDropzone>
                    <span fuiFileUploadDropzoneIcon></span>
                    <div fuiFileUploadItemText class="items-center">
                        <span class="font-medium text-palette-contrast">Click to upload or drag and drop</span>
                        <span class="text-xs">Images or PDF, up to 5 MB each</span>
                    </div>
                </div>
                <input fuiFileUploadHiddenInput />
                <ul fuiFileUploadItemGroup>
                    @for (file of upload.state().value; track keyOf(file)) {
                        @let state = uploadOf(file);
                        <li fuiFileUploadItem [file]="file" [class]="state.failed ? 'palette-danger' : ''">
                            <!-- an image's thumbnail, else the file's icon -->
                            @if (file.type.startsWith("image/")) {
                                <div fuiFileUploadItemPreview>
                                    <img fuiFileUploadItemPreviewImage alt="" />
                                </div>
                            } @else {
                                <span fuiFileUploadItemIcon></span>
                            }
                            <div fuiFileUploadItemText>
                                <span fuiFileUploadItemName></span>
                                @if (state.failed) {
                                    <span fuiFileUploadItemError>Upload failed.</span>
                                } @else if (state.progress < 100) {
                                    <div
                                        fuiProgressRoot
                                        [value]="state.progress"
                                        [attr.aria-label]="'Uploading ' + file.name"
                                        class="gap-1"
                                    >
                                        <div fuiProgressTrack>
                                            <div fuiProgressIndicator></div>
                                        </div>
                                    </div>
                                } @else {
                                    <span class="flex gap-1.5">
                                        <span fuiFileUploadItemSizeText></span>
                                        <span class="text-xs text-palette-accent/85">· Complete</span>
                                    </span>
                                }
                            </div>
                            @if (state.failed) {
                                <button
                                    fuiClickableButton
                                    variant="ghost"
                                    shape="square"
                                    size="sm"
                                    [attr.aria-label]="'Retry ' + file.name"
                                    (click)="retry(file)"
                                >
                                    <svg lucideRotateCw></svg>
                                </button>
                            }
                            <button fuiFileUploadItemDeleteTrigger [attr.aria-label]="'Delete ' + file.name"></button>
                        </li>
                    }
                    @for (rejection of upload.state().rejectedFiles; track 'rejected:' + keyOf(rejection.file)) {
                        <li fuiFileUploadItem [file]="rejection.file">
                            <!-- an image's thumbnail, else the file's icon -->
                            @if (rejection.file.type.startsWith("image/")) {
                                <div fuiFileUploadItemPreview>
                                    <img fuiFileUploadItemPreviewImage alt="" />
                                </div>
                            } @else {
                                <span fuiFileUploadItemIcon></span>
                            }
                            <div fuiFileUploadItemText>
                                <span fuiFileUploadItemName></span>
                                <span fuiFileUploadItemError>{{ reasonOf(rejection.reasons) }}</span>
                            </div>
                            <button
                                fuiFileUploadItemDeleteTrigger
                                [attr.aria-label]="'Dismiss ' + rejection.file.name"
                            ></button>
                        </li>
                    }
                </ul>
            </div>
        </div>
    `,
})
export default class FileUploadExample {
    protected readonly files = signal<File[]>(SEEDED);
    protected readonly uploads = signal<Record<string, Upload>>({
        [keyOf(SEEDED[0] as File)]: { progress: 100, failed: false },
        [keyOf(SEEDED[1] as File)]: { progress: 40, failed: false },
        [keyOf(SEEDED[2] as File)]: { progress: 60, failed: true },
    });
    protected readonly accept = ["image/*", ".pdf"];
    protected readonly keyOf = keyOf;

    constructor() {
        // the simulated transport: every running upload moves on
        const timer = window.setInterval(() => {
            this.uploads.update((all) => {
                let changed = false;
                const next = { ...all };
                for (const file of this.files()) {
                    const key = keyOf(file);
                    const upload = next[key] ?? { progress: 0, failed: false };
                    if (upload.failed || upload.progress >= 100) continue;
                    const progress = Math.min(100, upload.progress + 8);
                    next[key] = {
                        progress,
                        failed: file.name.includes("-fail") && progress >= 60,
                    };
                    changed = true;
                }
                return changed ? next : all;
            });
        }, 400);
        inject(DestroyRef).onDestroy(() => window.clearInterval(timer));
    }

    protected uploadOf(file: File): Upload {
        return this.uploads()[keyOf(file)] ?? { progress: 0, failed: false };
    }

    protected retry(file: File) {
        this.uploads.update((all) => ({
            ...all,
            [keyOf(file)]: { progress: 0, failed: false },
        }));
    }

    protected readonly announce = ({
        acceptedFiles,
        rejectedFiles,
    }: {
        acceptedFiles: File[];
        rejectedFiles: unknown[];
    }) => `${acceptedFiles.length} added, ${rejectedFiles.length} rejected`;

    protected reasonOf(reasons: readonly string[]): string {
        return REASONS[reasons[0] ?? ""] ?? "This file was not added.";
    }
}
