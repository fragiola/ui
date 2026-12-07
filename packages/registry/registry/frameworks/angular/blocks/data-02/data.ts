import type { TreeJson } from "@fragiola/tree-angular";

// The block's fixtures: the folders (a Tree document), the files in each
// folder, and the stand-in for the app's upload. No network: the app
// replaces `uploadFiles` with its own and keeps the files where it likes.

export type FolderTypes = { items: { folder: undefined } };

export type FileKind = "image" | "document" | "sheet" | "archive" | "code";

export type FileEntry = {
    id: string;
    name: string;
    kind: FileKind;
    /** in bytes */
    size: number;
    /** when it last changed, as an ISO date */
    modified: string;
};

export const ROOT_FOLDER = "drive";

export const FOLDERS: TreeJson<FolderTypes> = {
    version: 1,
    rootItemIds: [ROOT_FOLDER],
    items: {
        [ROOT_FOLDER]: {
            kind: "folder",
            label: "My drive",
            childItemIds: ["projects", "design", "finance", "photos"],
        },
        projects: {
            kind: "folder",
            label: "Projects",
            childItemIds: ["website", "mobile-app"],
        },
        website: { kind: "folder", label: "Website" },
        "mobile-app": { kind: "folder", label: "Mobile app" },
        design: {
            kind: "folder",
            label: "Design",
            childItemIds: ["brand"],
        },
        brand: { kind: "folder", label: "Brand" },
        finance: { kind: "folder", label: "Finance" },
        photos: { kind: "folder", label: "Photos" },
    },
    expandedItemIds: [ROOT_FOLDER, "projects"],
};

/** A file's share link (the app's own URL scheme). */
export function fileLink(file: FileEntry): string {
    return `https://drive.example.com/f/${file.id}`;
}

/** A folder's name. */
export function folderLabel(folder: string): string {
    return FOLDERS.items[folder]?.label ?? folder;
}

/** The folders inside a folder. */
export function subfolders(folder: string): readonly string[] {
    return FOLDERS.items[folder]?.childItemIds ?? [];
}

/** The folders from the top one down to `folder`, itself last. */
export function folderPath(folder: string): string[] {
    const parent = (child: string) =>
        Object.keys(FOLDERS.items).find((id) =>
            FOLDERS.items[id]?.childItemIds?.includes(child),
        );
    const path = [folder];
    for (let up = parent(folder); up; up = parent(up)) path.unshift(up);
    return path;
}

const file = (
    id: string,
    name: string,
    kind: FileKind,
    size: number,
    modified: string,
): FileEntry => ({ id, name, kind, size, modified });

export const FILES: Record<string, FileEntry[]> = {
    [ROOT_FOLDER]: [
        file("readme", "Read me.pdf", "document", 182_000, "2026-10-02"),
        file("budget", "Budget 2027.xlsx", "sheet", 64_200, "2026-11-18"),
    ],
    projects: [
        file("roadmap", "Roadmap.pdf", "document", 420_500, "2026-11-12"),
        file("kickoff", "Kickoff notes.docx", "document", 38_900, "2026-09-30"),
    ],
    website: [
        file("homepage", "Homepage.png", "image", 2_340_000, "2026-11-20"),
        file("sitemap", "Sitemap.json", "code", 5_600, "2026-11-04"),
        file("copy", "Landing copy.docx", "document", 22_100, "2026-11-21"),
    ],
    "mobile-app": [
        file("screens", "Screens.zip", "archive", 18_600_000, "2026-10-28"),
        file("release", "Release plan.pdf", "document", 210_000, "2026-11-15"),
    ],
    design: [
        file(
            "system",
            "Design system.pdf",
            "document",
            5_120_000,
            "2026-11-01",
        ),
        file("icons", "Icons.zip", "archive", 3_800_000, "2026-10-14"),
    ],
    brand: [
        file("logo", "Logo.svg", "image", 12_400, "2026-08-19"),
        file("palette", "Palette.png", "image", 640_000, "2026-08-19"),
        file(
            "guidelines",
            "Brand guidelines.pdf",
            "document",
            8_400_000,
            "2026-09-05",
        ),
    ],
    finance: [
        file("invoices", "Invoices Q3.xlsx", "sheet", 98_300, "2026-10-05"),
        file("payroll", "Payroll.xlsx", "sheet", 41_700, "2026-11-25"),
    ],
    photos: [
        file("offsite", "Team offsite.jpg", "image", 4_200_000, "2026-07-12"),
        file("office", "New office.jpg", "image", 3_100_000, "2026-06-30"),
        file("launch", "Launch party.jpg", "image", 5_600_000, "2026-11-08"),
    ],
};

const KINDS: Record<string, FileKind> = {
    png: "image",
    jpg: "image",
    jpeg: "image",
    gif: "image",
    svg: "image",
    webp: "image",
    xlsx: "sheet",
    csv: "sheet",
    zip: "archive",
    json: "code",
    ts: "code",
    tsx: "code",
    js: "code",
};

/** A file's kind, from its extension; a document unless known. */
export function kindOf(name: string): FileKind {
    return KINDS[name.split(".").pop()?.toLowerCase() ?? ""] ?? "document";
}

/** Stands in for the app's upload: resolves with the entries it made. */
export function uploadFiles(files: readonly File[]): Promise<FileEntry[]> {
    const now = new Date().toISOString().slice(0, 10);
    return new Promise((resolve) =>
        setTimeout(
            () =>
                resolve(
                    files.map((upload, index) => ({
                        id: `upload-${Date.now()}-${index}`,
                        name: upload.name,
                        kind: kindOf(upload.name),
                        size: upload.size,
                        modified: now,
                    })),
                ),
            300,
        ),
    );
}
