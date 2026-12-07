import {
    FileArchiveIcon,
    FileCodeIcon,
    FileImageIcon,
    FileSpreadsheetIcon,
    FileTextIcon,
    type LucideIcon,
} from "@lucide/vue";
import type { FileKind } from "#/blocks/data-02/data";

// The file list's view, icons and words (React's file-list.tsx exports them
// beside the component; a Vue SFC exports only its component).

export type View = "list" | "grid";

export const KIND_ICONS: Record<FileKind, LucideIcon> = {
    image: FileImageIcon,
    document: FileTextIcon,
    sheet: FileSpreadsheetIcon,
    archive: FileArchiveIcon,
    code: FileCodeIcon,
};

const bytes = new Intl.NumberFormat("en", {
    notation: "compact",
    style: "unit",
    unit: "byte",
    unitDisplay: "narrow",
});
const day = new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
});

/** A size in words: "182KB", "2.3MB". */
export const formatSize = (size: number) => `${bytes.format(size)}`;
/** A date in words: "Nov 18, 2026". */
export const formatDate = (iso: string) =>
    day.format(new Date(`${iso}T12:00:00`));
