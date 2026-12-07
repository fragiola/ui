import {
    QueryBuilderAddGroup,
    QueryBuilderAddRule,
    QueryBuilderClone,
    QueryBuilderRemove,
} from "#/ui/query-builder/controls/actions";
import { QueryBuilderCombinatorControl } from "#/ui/query-builder/controls/combinator-control";
import {
    QueryBuilderFieldSelect,
    QueryBuilderOperatorSelect,
    QueryBuilderValueSourceSelect,
} from "#/ui/query-builder/controls/selects";
import {
    QueryBuilderActions,
    QueryBuilderCombinator,
    QueryBuilderDropIndicator,
    QueryBuilderEmpty,
    QueryBuilderGroup,
    QueryBuilderHandle,
    QueryBuilderHeader,
    QueryBuilderNot,
    QueryBuilderRoot,
    QueryBuilderRule,
    QueryBuilderRules,
} from "#/ui/query-builder/parts";
import { QueryBuilderTemplateSimple } from "#/ui/query-builder/templates";
import { QueryBuilderValue } from "#/ui/query-builder/values/value";

// QueryBuilder — a headless, accessible query builder (nested groups of
// rules joined by AND/OR with NOT, one tab stop and the arrows between the
// nodes, drag and drop, validation as data, SQL, MongoDB, JsonLogic and CEL
// exports) from @fragiola/query-builder-angular, styled by the `query`
// family, in Angular (React's: ui/query-builder.tsx). A special component:
// a styled layer over a published package, installed with one command.
//
// One export, `QUERY_BUILDER`: the package's parts under the same names,
// each a directive (or a component) on the consumer's element named after
// its member (QueryBuilder.Root → QueryBuilderRoot, `[fuiQueryBuilderRoot]`;
// Group, Rules, Rule, Combinator, Not, Handle, Empty) and its drag and drop
// entry's DropIndicator, each wearing its `query` member, plus a group's
// Header and the Actions. Then the controls the package leaves to the app,
// composed from the registry and wired by its injection functions:
// FieldSelect, OperatorSelect and ValueSourceSelect (Select),
// CombinatorControl (SegmentedControl), Value (Input, Tags Input, Select,
// Combobox or Switch, by the editor the rule calls for) and AddRule,
// AddGroup, Clone and Remove (Clickable). The model, the features, the
// formats and parsers and the injection functions are the package's:
//
//   import { createQueryBuilderModel } from "@fragiola/query-builder-angular";
//   import { dragAndDrop } from "@fragiola/query-builder-angular/drag-and-drop";
//   import { formatSql } from "@fragiola/query-builder-angular/format/sql";
//
// QueryBuilderTemplateSimple (React's QueryBuilder.Template.Simple) renders
// a whole builder from its fields; the parts are there for the builder that
// outgrows it. The array is imported through `#/ui/…`, never a relative
// path: Angular's compiler writes an example's import of a part from the
// module the array names it through, which must export the part.
//
// See the parts for what each one adds, and families/query.ts for why it
// looks the way it does.

export const QUERY_BUILDER = [
    QueryBuilderTemplateSimple,
    QueryBuilderRoot,
    QueryBuilderGroup,
    QueryBuilderHeader,
    QueryBuilderActions,
    QueryBuilderRules,
    QueryBuilderRule,
    QueryBuilderCombinator,
    QueryBuilderNot,
    QueryBuilderHandle,
    QueryBuilderEmpty,
    QueryBuilderDropIndicator,
    QueryBuilderCombinatorControl,
    QueryBuilderFieldSelect,
    QueryBuilderOperatorSelect,
    QueryBuilderValueSourceSelect,
    QueryBuilderValue,
    QueryBuilderAddRule,
    QueryBuilderAddGroup,
    QueryBuilderClone,
    QueryBuilderRemove,
] as const;
