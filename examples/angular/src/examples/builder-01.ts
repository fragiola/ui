import { Component } from "@angular/core";
import { Builder01 } from "#/components/blocks/builder-01/builder-01";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-builder-01",
    imports: [Builder01],
    host: { class: "contents" },
    template: `<div fuiBuilder01></div>`,
})
export default class Builder01Demo {}
