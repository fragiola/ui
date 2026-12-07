import { Component, computed, Directive, input } from "@angular/core";
import { DropZoneRoot as DropZoneRootPrimitive } from "@fragiola/primitives-angular/drop-zone";
import { LucideCloudUpload } from "@lucide/angular";
import { file } from "#/families/file";
import { cn } from "#/lib/cn";

// DropZone — a target files are dropped on, pasted on (Ctrl or Cmd+V) or
// picked for in the browser's dialog, which a press (Enter, Space, a click)
// opens, in Angular (React's: ui/drop-zone.tsx, spec/drop-zone.md). It
// reports the accepted (`accept`) and the rejected files (`(fileDrop)`) and
// writes the app's `announcement` into a polite live region. It keeps no
// files: a list and a form value are a FileUpload. Primitives-backed:
// Fragiola Primitives' DropZone. The look is the `file` family's.
//
//   <div fuiDropZoneRoot accept=".csv" (fileDrop)="take($event)">   the target, a button
//     <span fuiDropZoneIcon></span>              an upload cloud unless it has content of its own
//     …                                          its content names it
//   </div>
//
//   <div fuiDropZoneTemplateSimple accept=".csv" hint="CSV files only">
//     Drop contacts here or click to choose      the line of copy (this one by default)
//   </div>
//
// React's `DropZone.Template.Simple` is DropZoneTemplateSimple: a component
// on the consumer's element, which is the Root (every Root input and output,
// `class` on the target), whose template holds the icon, the line of copy
// and the `hint`. The parts are the DROP_ZONE array (frameworks.ts, IDIOMS).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** Fragiola Primitives' DropZone Root, with its inputs and outputs. */
const ROOT = {
    directive: DropZoneRootPrimitive,
    inputs: ["accept", "multiple", "disabled", "announcement"],
    outputs: ["fileDrop", "dropTargetChange"],
};

/** The target: `file.dropZone`, merged with the consumer's `class`. */
@Directive()
abstract class DropZoneTarget {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(file.dropZone(), this.userClass()),
    );
}

/** The target, a button: a dashed `line` box; while files are dragged over it, the dashed `ring` drop outline. */
@Directive({
    selector: "[fuiDropZoneRoot]",
    hostDirectives: [ROOT],
    host: { "data-slot": "drop-zone", "[class]": "classes()" },
})
export class DropZoneRoot extends DropZoneTarget {}

/** The featured icon at the zone's top (`file.icon`), an upload cloud by default. */
@Component({
    selector: "[fuiDropZoneIcon]",
    imports: [LucideCloudUpload],
    host: {
        "data-slot": "drop-zone-icon",
        "aria-hidden": "true",
        "[class]": "classes()",
    },
    template: `<ng-content><svg lucideCloudUpload></svg></ng-content>`,
})
export class DropZoneIcon {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(file.icon(), this.userClass()),
    );
}

/**
 * The common drop zone: the icon, a line of copy (its content, "Drop files
 * here or click to choose" by default) and an optional `hint` below it (the
 * accepted types, a size limit). Its element is the Root.
 */
@Component({
    selector: "[fuiDropZoneTemplateSimple]",
    imports: [DropZoneIcon],
    hostDirectives: [ROOT],
    host: { "data-slot": "drop-zone", "[class]": "classes()" },
    template: `
        <span fuiDropZoneIcon></span>
        <span [class]="text">
            <span [class]="label"><ng-content>Drop files here or click to choose</ng-content></span>
            @if (hint()) {
                <span [class]="meta">{{ hint() }}</span>
            }
        </span>
    `,
})
export class DropZoneTemplateSimple extends DropZoneTarget {
    readonly hint = input<string>();
    protected readonly text = file.text();
    protected readonly label = file.label();
    protected readonly meta = file.meta();
}

/** DropZone's directives and components, for a component's `imports`. */
export const DROP_ZONE = [
    DropZoneRoot,
    DropZoneIcon,
    DropZoneTemplateSimple,
] as const;
