import { NgTemplateOutlet } from "@angular/common";
import { Component, contentChildren, TemplateRef } from "@angular/core";
import { SplitterGrip, SplitterGroup, SplitterSeparator } from "../parts";

// Splitter.Template.Simple, in Angular (React's: templates/simple.tsx) — a
// split view in one element, so a page does not place a separator between
// every pair of panels by hand:
//
//   <div fuiSplitterTemplateSimple class="h-80">
//       <ng-template><div fuiSplitterPanel id="files" defaultSize="25%" minSize="10rem" collapsible>…</div></ng-template>
//       <ng-template><div fuiSplitterPanel id="editor">…</div></ng-template>
//   </div>
//
// A group of the panels it is given, with a separator and its grip between
// each pair. React maps its children; an Angular component cannot place
// markup between projected nodes, so each panel is one of the consumer's
// `<ng-template>`s, in order, rendered where it goes (`@if` around one
// skips it, so a conditional panel just works). The templates are declared
// inside the group, so the panels find it, and a panel that holds another
// Template.Simple nests it. Sizes, constraints and collapsing are the
// panels' own inputs. It is assembled from the Splitter parts and nothing
// else: a layout that outgrows it copies this file and edits the parts.
// Other templates are examples to copy, never registry code.
//
// The template rules (the same as React's): no style of its own, no
// appearance inputs, one `class` going to the main piece (the Group, the
// host). Group's own inputs and outputs — orientation, [(layout)],
// defaultLayout, (layoutCommit), disabled, model, splitterRef,
// keyboardStep, resetOnDoubleClick — are behaviour, forwarded to it.
//
// Accessible names are the parts' English default ("Resize"); a page that
// needs one name per separator composes the parts.
@Component({
    selector: "[fuiSplitterTemplateSimple]",
    imports: [NgTemplateOutlet, SplitterGrip, SplitterSeparator],
    template: `
        @for (panel of panels(); track panel; let first = $first) {
            @if (!first) {
                <div fuiSplitterSeparator><span fuiSplitterGrip></span></div>
            }
            <ng-container [ngTemplateOutlet]="panel" />
        }
    `,
})
export class SplitterTemplateSimple extends SplitterGroup {
    /** The panels, in order: `<ng-template>`s holding a `fuiSplitterPanel`. */
    protected readonly panels = contentChildren(TemplateRef);
}
