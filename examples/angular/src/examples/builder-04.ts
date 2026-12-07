import { Component } from "@angular/core";
import { Builder04 } from "#/components/blocks/builder-04/builder-04";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-builder-04",
    imports: [Builder04],
    host: { class: "contents" },
    template: `<div fuiBuilder04></div>`,
})
export default class Builder04Demo {}
