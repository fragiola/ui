import { Component } from "@angular/core";
import { Builder03 } from "#/components/blocks/builder-03/builder-03";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-builder-03",
    imports: [Builder03],
    host: { class: "contents" },
    template: `<div fuiBuilder03></div>`,
})
export default class Builder03Demo {}
