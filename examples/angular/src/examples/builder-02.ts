import { Component } from "@angular/core";
import { Builder02 } from "#/components/blocks/builder-02/builder-02";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-builder-02",
    imports: [Builder02],
    host: { class: "contents" },
    template: `<div fuiBuilder02></div>`,
})
export default class Builder02Demo {}
