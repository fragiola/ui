import { Component } from "@angular/core";
import { AVATAR } from "#/components/ui/avatar";

const MEMBERS = [
    { name: "Ada Lovelace", role: "Owner", src: 1, initials: "AL" },
    { name: "Grace Hopper", role: "Admin", src: 2, initials: "GH" },
    { name: "Alan Turing", role: "Member", src: null, initials: "AT" },
] as const;

// A workspace's member list in the default look: an avatar with an image,
// and one without, which shows its initials. Then the sizes, set with a
// size-* class, and a broken image falling back to the initials. No palette
// row: an avatar is not "a blue avatar".
@Component({
    selector: "example-avatar",
    imports: [AVATAR],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <ul class="flex max-w-sm flex-col gap-3">
                @for (member of members; track member.name) {
                    <li class="flex items-center gap-3">
                        <span fuiAvatarRoot>
                            @if (member.src) {
                                <span
                                    fuiAvatarImage
                                    [src]="'https://avatars.githubusercontent.com/u/' + member.src + '?v=4'"
                                    [alt]="member.name"
                                ></span>
                            }
                            <span fuiAvatarFallback>{{ member.initials }}</span>
                        </span>
                        <div class="flex flex-col">
                            <span class="text-sm font-medium">{{ member.name }}</span>
                            <span class="text-xs text-palette-accent/85">{{ member.role }}</span>
                        </div>
                    </li>
                }
            </ul>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">size</span>
                <div class="flex items-center gap-4">
                    <span fuiAvatarRoot><span fuiAvatarFallback>AL</span></span>
                    <span fuiAvatarRoot class="size-12"><span fuiAvatarFallback>AL</span></span>
                    <span fuiAvatarRoot class="size-16"><span fuiAvatarFallback>AL</span></span>
                </div>
            </div>

            <!-- the image fails to load: the fallback takes its place -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">broken image</span>
                <div class="flex items-center gap-4">
                    <span fuiAvatarRoot>
                        <span fuiAvatarImage [src]="'/broken.jpg'" [alt]="'Broken'"></span>
                        <span fuiAvatarFallback>??</span>
                    </span>
                </div>
            </div>
        </div>
    `,
})
export default class AvatarExample {
    protected readonly members = MEMBERS;
}
