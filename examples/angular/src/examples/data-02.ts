import { Component } from "@angular/core";
import { Data02 } from "#/components/blocks/data-02/data-02";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-data-02",
    imports: [Data02],
    host: { class: "contents" },
    template: `<div fuiData02></div>`,
})
export default class Data02Demo {}
