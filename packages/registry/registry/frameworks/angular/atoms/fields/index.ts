import { Input } from "./input";
import { Numeric } from "./numeric";
import { Textarea } from "./textarea";

// The bare controls, in Angular (React's: atoms/fields/index.ts): three
// directives on the consumer's own element, `<input fuiInput>`,
// `<textarea fuiTextarea>` and `<input fuiNumeric>`, and the templates
// (TEMPLATE: `<div fuiTemplateSimple label="…">`).
export const ATOMS_FIELDS = [Input, Textarea, Numeric] as const;

export { TEMPLATE } from "./templates";
export { TemplateSimple } from "./templates/simple";
export { Input, Numeric, Textarea };
