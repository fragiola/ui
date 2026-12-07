// A rule's field, operator and value-source controls, in Vue (React's:
// ui/query-builder/controls/selects.tsx): the registry's Select (`field.row`
// + `popup` + `menu`), wired by the package's composables (`useRuleField`,
// `useRuleOperator`, `useRuleValueSource`). The trigger carries the part's
// attributes (`data-query-builder-part`, `data-node-id`) and its own
// `data-slot`. Choosing runs the part's command: a new field resets the
// operator and the value to the field's defaults, a new operator resets what
// no longer fits (the package's rules). Each reads its rule from the
// enclosing `QueryBuilder.Rule` unless given `rule-id`. Name it
// (`aria-label`): "Field", "Operator" and "Value source" unless given.

export { default as FieldSelect } from "./query-builder-field-select.vue";
export { default as OperatorSelect } from "./query-builder-operator-select.vue";
export { default as ValueSourceSelect } from "./query-builder-value-source-select.vue";
