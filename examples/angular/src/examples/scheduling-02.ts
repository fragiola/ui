import { Component } from "@angular/core";
import { Scheduling02 } from "#/components/blocks/scheduling-02/scheduling-02";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-scheduling-02",
    imports: [Scheduling02],
    host: { class: "contents" },
    template: `<div fuiScheduling02></div>`,
})
export default class Scheduling02Demo {}
