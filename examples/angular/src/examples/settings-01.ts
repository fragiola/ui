import { Component } from "@angular/core";
import { Settings01 } from "#/components/blocks/settings-01/settings-01";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-settings-01",
    imports: [Settings01],
    host: { class: "contents" },
    template: `<div fuiSettings01></div>`,
})
export default class Settings01Demo {}
