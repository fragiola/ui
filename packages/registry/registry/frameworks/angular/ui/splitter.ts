import {
    SplitterGrip,
    SplitterGroup,
    SplitterPanel,
    SplitterSeparator,
} from "#/ui/splitter/parts";
import { SplitterTemplateSimple } from "#/ui/splitter/templates";

// Splitter — resizable split views (pointer and keyboard resizing, nested
// groups, collapsible panels, size constraints in any unit, RTL) from
// @fragiola/splitter-angular, styled by the `split` family, in Angular
// (React's: ui/splitter.tsx). A special component: a styled layer over a
// published package, installed with one command.
//
// One export, `SPLITTER`, for a component's `imports`: the package's three
// directives under the same names (`fuiSplitterGroup`, `fuiSplitterPanel`,
// `fuiSplitterSeparator`), each wearing its `split` member, plus the Grip a
// separator shows (`fuiSplitterGrip`). The model, when code drives the
// layout, is the package's:
//
//   import { injectSplitter } from "@fragiola/splitter-angular";
//
// SplitterTemplateSimple (`fuiSplitterTemplateSimple`) puts a separator with
// a grip between the panels it is given; the parts are there for the layout
// that outgrows it.
//
// See the parts for what each one adds, and families/split.ts for why it
// looks the way it does.

export const SPLITTER = [
    SplitterTemplateSimple,
    SplitterGroup,
    SplitterPanel,
    SplitterSeparator,
    SplitterGrip,
] as const;
