import { Component } from "@angular/core";
import { Onboarding01 } from "#/components/blocks/onboarding-01/onboarding-01";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-onboarding-01",
    imports: [Onboarding01],
    host: { class: "contents" },
    template: `<div fuiOnboarding01></div>`,
})
export default class Onboarding01Demo {}
