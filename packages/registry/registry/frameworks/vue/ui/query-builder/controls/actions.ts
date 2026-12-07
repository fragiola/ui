// The structure's actions, on the registry's Clickable, in Vue (React's:
// ui/query-builder/controls/actions.tsx): each one runs one command of the
// package's model, so it is undoable, vetoable and announced like any other.
// Disabled with their node (a disabled node refuses edits).
//
//   AddRule   `rule.add` into a group: a ghost button, "Rule" with a plus
//   AddGroup  `group.add` into a group (disabled where `maxLevels` refuses
//             one): a ghost button, "Group" with a plus
//   Clone     `node.clone` of a rule or a group, after it: an icon button
//   Remove    `node.remove` of a rule or a group: an icon button
//
// AddRule and AddGroup act on the enclosing `QueryBuilder.Group` (or the
// root group) unless given `group-id`; Clone and Remove on the enclosing
// `QueryBuilder.Rule` or `Group` unless given `node-id` — never the root
// group, which is the query. The words are English defaults: AddRule and
// AddGroup show "Rule" and "Group" and are named "Add rule" and "Add
// group" unless given a default slot (which names them) or an `aria-label`;
// Clone and Remove are named "Duplicate" and "Remove".

export { default as AddGroup } from "./query-builder-add-group.vue";
export { default as AddRule } from "./query-builder-add-rule.vue";
export { default as Clone } from "./query-builder-clone.vue";
export { default as Remove } from "./query-builder-remove.vue";
