"use client";

import {
    AddGroup,
    AddRule,
    Clone,
    Remove,
} from "./query-builder/controls/actions";
import { CombinatorControl } from "./query-builder/controls/combinator-control";
import {
    FieldSelect,
    OperatorSelect,
    ValueSourceSelect,
} from "./query-builder/controls/selects";
import {
    Actions,
    Combinator,
    DropIndicator,
    Empty,
    Group,
    Handle,
    Header,
    Not,
    Root,
    Rule,
    Rules,
} from "./query-builder/parts";
import { Template } from "./query-builder/templates";
import { Value } from "./query-builder/values/value";

// QueryBuilder — a headless, accessible query builder (nested groups of
// rules joined by AND/OR with NOT, one tab stop and the arrows between the
// nodes, drag and drop, validation as data, SQL, MongoDB, JsonLogic and CEL
// exports) from @fragiola/query-builder-react, styled by the `query`
// family. A special component: a styled layer over a published package,
// installed with one command.
//
// One export, `QueryBuilder`: the package's parts under the same names
// (Root, Group, Rules, Rule, Combinator, Not, Handle, Empty) and its drag
// and drop entry's DropIndicator, each wearing its `query` member, plus a
// group's Header and the Actions. Then the controls the package leaves to
// the app, composed from the registry and wired by its part hooks:
// FieldSelect, OperatorSelect and ValueSourceSelect (Select),
// CombinatorControl (SegmentedControl), Value (Input, Tags Input, Select,
// Combobox or Switch, by the editor the rule calls for) and AddRule,
// AddGroup, Clone and Remove (Clickable). The model, the features, the
// formats and parsers and the part hooks are the package's:
//
//   import { createQueryBuilderModel } from "@fragiola/query-builder-react";
//   import { dragAndDrop } from "@fragiola/query-builder-react/drag-and-drop";
//   import { formatSql } from "@fragiola/query-builder-react/format/sql";
//
// QueryBuilder.Template.Simple renders a whole builder from its fields;
// the parts are there for the builder that outgrows it.
//
// See the parts for what each one adds, and families/query.ts for why it
// looks the way it does.

export const QueryBuilder = {
    Template,
    Root,
    Group,
    Header,
    Actions,
    Rules,
    Rule,
    Combinator,
    Not,
    Handle,
    Empty,
    DropIndicator,
    CombinatorControl,
    FieldSelect,
    OperatorSelect,
    ValueSourceSelect,
    Value,
    AddRule,
    AddGroup,
    Clone,
    Remove,
};
