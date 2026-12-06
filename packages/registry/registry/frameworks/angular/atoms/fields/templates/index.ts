import { TemplateSimple } from "./simple";

// The input templates, in Angular (React's: Input.Template.Simple). React
// hangs the namespace on its Input function; an Angular template reaches a
// component through `imports`, so the templates are this array
// (frameworks.ts, IDIOMS). One template today; the array is ready for more.
export const TEMPLATE = [TemplateSimple] as const;
