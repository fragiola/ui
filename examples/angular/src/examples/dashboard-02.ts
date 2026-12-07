import { Component } from "@angular/core";
import { Dashboard02 } from "#/components/blocks/dashboard-02/dashboard-02";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-dashboard-02",
    imports: [Dashboard02],
    host: { class: "contents" },
    template: `<div fuiDashboard02></div>`,
})
export default class Dashboard02Demo {}
