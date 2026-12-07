import { Component } from "@angular/core";
import { Dashboard01 } from "#/components/blocks/dashboard-01/dashboard-01";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-dashboard-01",
    imports: [Dashboard01],
    host: { class: "contents" },
    template: `<div fuiDashboard01></div>`,
})
export default class Dashboard01Demo {}
