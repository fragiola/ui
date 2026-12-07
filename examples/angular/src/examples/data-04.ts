import { Component } from "@angular/core";
import { Data04 } from "#/components/blocks/data-04/data-04";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-data-04",
    imports: [Data04],
    host: { class: "contents" },
    template: `<div fuiData04></div>`,
})
export default class Data04Demo {}
