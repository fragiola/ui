import InputControl from "./fields-input.vue";
import Numeric from "./fields-numeric.vue";
import Textarea from "./fields-textarea.vue";
import { Template } from "./templates";

// The bare controls, in Vue (React's: atoms/fields/index.ts). Input is the
// bare control with the Template namespace attached.
// Access: <Input />, <Input.Template.Simple label="..." />
const Input = Object.assign(InputControl, { Template });

export const AtomsFields = {
    Input,
    Textarea,
    Numeric,
};

export { Input, Numeric, Textarea };
