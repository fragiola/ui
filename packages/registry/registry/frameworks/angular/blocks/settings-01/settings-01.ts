import {
    Component,
    computed,
    ElementRef,
    input,
    signal,
    viewChild,
} from "@angular/core";
import { TEXT } from "#/atoms/text";
import { DangerSection } from "#/blocks/settings-01/components/danger-section";
import { NotificationsSection } from "#/blocks/settings-01/components/notifications-section";
import { ProfileSection } from "#/blocks/settings-01/components/profile-section";
import {
    SECTIONS,
    type SectionId,
    SectionNav,
} from "#/blocks/settings-01/components/section-nav";
import { SecuritySection } from "#/blocks/settings-01/components/security-section";
import { cn } from "#/lib/cn";
import { ToastProvider, ToastTemplateSimple } from "#/ui/toast";

// Settings 01 — an account's settings: a section nav beside the sections
// (profile with an avatar upload, notification switches, security with the
// password, two-factor authentication and the sessions, and the danger
// zone). The sections scroll inside the block; the nav scrolls to one,
// moves the focus to its heading and follows the scroll. Every form ends in
// a toast, on the fixtures in `data.ts`. Mount it in the app's settings
// route: it fills the height it is given. Narrower than 48rem the nav goes
// above the sections.
//
// A component on the consumer's element (`<div fuiSettings01>`), the
// block's root, which is also the toasts' Provider (it renders no element
// of its own); its one input is `class`, the palette channel
// (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** The page: the nav and the sections that scroll beside it. The host is its frame. */
@Component({
    selector: "[fuiAccountSettings]",
    imports: [
        TEXT,
        SectionNav,
        ProfileSection,
        NotificationsSection,
        SecuritySection,
        DangerSection,
    ],
    host: {
        class: "mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-4 p-4 @3xl:flex-row @3xl:gap-8 @3xl:p-8",
    },
    template: `
        <div [class]="aside">
            <header [class]="intro">
                <h1 fuiTextHeading>Settings</h1>
                <p [class]="secondary">Your account and how it reaches you.</p>
            </header>
            <nav fuiSectionNav [current]="current()" (select)="go($event)"></nav>
        </div>
        <div #scroller [class]="scrollerClass" (scroll)="follow()">
            <div fuiProfileSection></div>
            <div fuiNotificationsSection></div>
            <div fuiSecuritySection></div>
            <div fuiDangerSection></div>
        </div>
    `,
})
class AccountSettings {
    protected readonly aside = "flex shrink-0 flex-col gap-4 @3xl:w-48";
    protected readonly intro = "flex flex-col gap-1";
    protected readonly secondary = "text-sm text-palette-accent/85";
    protected readonly scrollerClass =
        "flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto p-1";
    private readonly scroller = viewChild.required("scroller", {
        read: ElementRef,
    });
    protected readonly current = signal<SectionId>("profile");

    // The section whose top has passed the scroller's top is current; the
    // last one once the scroller reaches its end.
    protected follow() {
        const box = this.scroller().nativeElement as HTMLElement;
        const top = box.getBoundingClientRect().top;
        let found: SectionId = SECTIONS[0].id;
        for (const { id } of SECTIONS) {
            const section = box.querySelector(`[data-section="${id}"]`);
            if (section && section.getBoundingClientRect().top - top <= 32)
                found = id;
        }
        if (box.scrollTop + box.clientHeight >= box.scrollHeight - 2)
            found = "danger";
        this.current.set(found);
    }

    protected go(id: SectionId) {
        const box = this.scroller().nativeElement as HTMLElement;
        const heading = box.querySelector<HTMLElement>(
            `[data-section="${id}"] h2`,
        );
        heading?.scrollIntoView({ block: "start" });
        heading?.focus({ preventScroll: true });
        this.current.set(id);
    }
}

@Component({
    selector: "[fuiSettings01]",
    imports: [AccountSettings, ToastTemplateSimple],
    hostDirectives: [ToastProvider],
    host: { "[class]": "classes()" },
    template: `
        <div fuiAccountSettings></div>
        <div fuiToastTemplateSimple></div>
    `,
})
export class Settings01 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface @container flex h-full min-h-0 w-full flex-col bg-palette-base text-palette-contrast",
            this.userClass(),
        ),
    );
}
