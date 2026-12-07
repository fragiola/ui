import {
    Component,
    contentChild,
    Directive,
    input,
    signal,
} from "@angular/core";
import {
    LucideChevronDown,
    LucideDownload,
    LucideEllipsis,
    LucideInfo,
    LucideMail,
    LucideTrendingUp,
    LucideUserPlus,
} from "@lucide/angular";
import type { EChartsOption } from "echarts";
import { Badge } from "#/components/atoms/badge";
import { CLICKABLE } from "#/components/atoms/clickable";
import { Input } from "#/components/atoms/fields";
import { TextHeading } from "#/components/atoms/text";
import { foundation } from "#/components/families/foundation";
import { ACCORDION } from "#/components/ui/accordion";
import { ALERT } from "#/components/ui/alert";
import { AVATAR } from "#/components/ui/avatar";
import { CALENDAR } from "#/components/ui/calendar";
import { Chart } from "#/components/ui/chart";
import { CHECKBOX } from "#/components/ui/checkbox";
import { DIALOG } from "#/components/ui/dialog";
import { DROPDOWN_MENU } from "#/components/ui/dropdown-menu";
import { FIELD } from "#/components/ui/field";
import { OTP_FIELD } from "#/components/ui/otp-field";
import { PAGINATION } from "#/components/ui/pagination";
import { PROGRESS } from "#/components/ui/progress";
import { RADIO, RadioGroup } from "#/components/ui/radio";
import { RATING } from "#/components/ui/rating";
import { SELECT } from "#/components/ui/select";
import { SLIDER } from "#/components/ui/slider";
import { SWITCH } from "#/components/ui/switch";
import { TABLE } from "#/components/ui/table";
import { TABS } from "#/components/ui/tabs";
import { Toggle } from "#/components/ui/toggle";
import { ToggleGroup } from "#/components/ui/toggle-group";
import { TOOLTIP } from "#/components/ui/tooltip";

// The registry at a glance: an app's cards drawn with real components, the
// way the Create page's preview composes them, in its first design. Two
// classes do all the colouring — `palette-blue` on the solid things (the
// primary button, the chart, the badge, the progress bar) and its surface
// twin `palette-surface-blue` on the controls (their focus ring and "on"
// state). Everything else takes the neutral floor.
//
// The cards fill three columns on a wide frame and stack on a narrow one.
// "Invite" opens a Dialog, which covers the page on fragiola.com. There are
// more cards than a landing's preview is tall, on purpose: fragiola.com's
// live preview scrolls the showcase instead of ending above an empty band.

const ACTION = "palette-blue";
const CONTROL = "palette-surface-blue";

const PLANS = ["Starter", "Team", "Enterprise"];
const MONTHS = ["Dec", "Jan", "Feb", "Mar", "Apr", "May"];
const TEAM = [
    { initials: "AL", name: "Ada Lovelace", role: "Owner" },
    { initials: "GH", name: "Grace Hopper", role: "Editor" },
    { initials: "AT", name: "Alan Turing", role: "Viewer" },
];
const TIERS = [
    { value: "starter", name: "Starter", price: "$0" },
    { value: "team", name: "Team", price: "$12" },
    { value: "enterprise", name: "Enterprise", price: "$29" },
];
const INVOICES = [
    { id: "INV-104", status: "Paid", amount: "$250.00" },
    { id: "INV-105", status: "Pending", amount: "$150.00" },
    { id: "INV-106", status: "Paid", amount: "$450.00" },
    { id: "INV-107", status: "Overdue", amount: "$350.00" },
];
const STATUS_PALETTE: Record<string, string> = {
    Paid: "palette-green",
    Pending: "palette-orange",
    Overdue: "palette-danger",
};
const CODE = [0, 1, 2, 3, 4, 5];
const QUESTIONS = [
    {
        question: "Can I change my plan later?",
        answer: "Yes. Upgrades apply at once and are prorated; downgrades take effect at the end of the billing period.",
    },
    {
        question: "How do refunds work?",
        answer: "Annual plans can be refunded in full within 30 days. Monthly plans can be cancelled at any time.",
    },
    {
        question: "Is there a discount for nonprofits?",
        answer: "Yes. Write to us from your organisation's address and we apply 50% off every plan.",
    },
];
const NOTIFICATIONS = [
    { id: "showcase-mentions", label: "Mentions", on: true },
    { id: "showcase-digest", label: "Weekly digest", on: false },
];

type PlainDate = { year: number; month: number; day: number };

// A week from today, as the calendar's plain `{ year, month, day }` value.
function nextWeek(): PlainDate {
    const now = new Date();
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7);
    return {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        day: date.getDate(),
    };
}

const REVENUE_OPTION: EChartsOption = {
    grid: { left: 0, right: 0, top: 8, bottom: 20 },
    yAxis: { show: false },
    series: [
        {
            type: "bar",
            barWidth: "60%",
            itemStyle: { borderRadius: 4 },
            data: [31, 36, 34, 41, 40, 48],
        },
    ],
};

const BUDGET_FORMAT: Intl.NumberFormatOptions = {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
};

/** Marks a card's action (`<ng-container cardAction>`), drawn beside its title. */
@Directive({ selector: "[cardAction]" })
class CardAction {}

/** Marks a card's footer (`<ng-container cardFooter>`); the footer bar is drawn only with one. */
@Directive({ selector: "[cardFooter]" })
class CardFooter {}

// Card — a titled panel with an optional action, body and footer, on the
// consumer's `<section>`: `<section card heading="…" description="…">`.
@Component({
    selector: "section[card]",
    imports: [TextHeading],
    host: { "[class]": "classes" },
    template: `
        <header class="flex items-start justify-between gap-3 px-5 pt-5">
            <div class="flex min-w-0 flex-col gap-1">
                <h3 fuiTextHeading class="text-sm">{{ heading() }}</h3>
                @if (description()) {
                    <p class="text-xs text-palette-accent/85">{{ description() }}</p>
                }
            </div>
            <ng-content select="[cardAction]" />
        </header>
        <div class="flex flex-col gap-4 px-5 py-4"><ng-content /></div>
        @if (footer()) {
            <footer class="flex items-center gap-2 border-t border-palette-line px-5 py-3">
                <ng-content select="[cardFooter]" />
            </footer>
        }
    `,
})
class Card {
    readonly heading = input.required<string>();
    readonly description = input<string>();
    protected readonly footer = contentChild(CardFooter);
    protected readonly classes =
        `${foundation.panel()} flex flex-col overflow-hidden shadow-sm`;
}

@Component({
    selector: "example-component-showcase",
    imports: [
        ACCORDION,
        ALERT,
        AVATAR,
        Badge,
        CALENDAR,
        Card,
        CardAction,
        CardFooter,
        Chart,
        CHECKBOX,
        CLICKABLE,
        DIALOG,
        DROPDOWN_MENU,
        FIELD,
        Input,
        LucideChevronDown,
        LucideDownload,
        LucideEllipsis,
        LucideInfo,
        LucideMail,
        LucideTrendingUp,
        LucideUserPlus,
        OTP_FIELD,
        PAGINATION,
        PROGRESS,
        RADIO,
        RadioGroup,
        RATING,
        SELECT,
        SLIDER,
        SWITCH,
        TABLE,
        TABS,
        Toggle,
        ToggleGroup,
        TOOLTIP,
    ],
    host: { class: "contents" },
    template: `
        <div class="palette-surface grid w-full gap-4 bg-palette-base text-palette-contrast sm:grid-cols-2 lg:grid-cols-3">
            <div class="flex flex-col gap-4">
                <!-- Sign up -->
                <section card heading="Create an account" description="Start your 14-day trial.">
                    <div [class]="control + ' flex flex-col gap-4'">
                        <div fuiFieldRoot>
                            <label fuiFieldLabel>Email</label>
                            <div fuiFieldRow>
                                <div fuiFieldBody>
                                    <div fuiFieldInset>
                                        <svg lucideMail class="size-4"></svg>
                                    </div>
                                    <input fuiInput type="email" placeholder="ada@example.com" />
                                </div>
                            </div>
                        </div>
                        <div fuiFieldRoot>
                            <label fuiFieldLabel>Plan</label>
                            <ng-container fuiSelectRoot defaultValue="Team">
                                <button fuiSelectTrigger>
                                    <span fuiSelectValue></span>
                                </button>
                                <ng-template fuiSelectContent>
                                    @for (plan of plans; track plan) {
                                        <div fuiSelectItem [value]="plan">{{ plan }}</div>
                                    }
                                </ng-template>
                            </ng-container>
                        </div>
                        <div fuiFieldChoiceRoot>
                            <button fuiCheckboxRoot id="showcase-terms" defaultChecked>
                                <span fuiCheckboxIndicator></span>
                            </button>
                            <label fuiFieldLabel for="showcase-terms">I agree to the terms</label>
                        </div>
                    </div>
                    <ng-container cardFooter>
                        <button fuiClickableButton variant="outline" size="sm">Sign in</button>
                        <button fuiClickableButton size="sm" [class]="action + ' ms-auto'">Get started</button>
                    </ng-container>
                </section>

                <!-- Notifications -->
                <section card heading="Notifications">
                    <div [class]="control + ' flex flex-col gap-3'">
                        @for (item of notifications; track item.id) {
                            <div fuiFieldChoiceRoot class="justify-between">
                                <label fuiFieldLabel [attr.for]="item.id">{{ item.label }}</label>
                                <button fuiSwitchRoot [id]="item.id" [defaultChecked]="item.on">
                                    <span fuiSwitchThumb></span>
                                </button>
                            </div>
                        }
                    </div>
                </section>

                <!-- Plan -->
                <section card heading="Plan" description="Billed per seat.">
                    <ng-container cardAction>
                        <div
                            fuiToggleGroup
                            aria-label="Billing period"
                            [value]="billing()"
                            (valueChange)="setBilling($event)"
                            [class]="control"
                        >
                            <button fuiToggle value="monthly" size="sm">Monthly</button>
                            <button fuiToggle value="yearly" size="sm">Yearly</button>
                        </div>
                    </ng-container>
                    <div fuiRadioGroup defaultValue="team" aria-label="Plan" [class]="control">
                        @for (tier of tiers; track tier.value) {
                            <div fuiFieldChoiceRoot>
                                <button fuiRadioRoot [value]="tier.value" [id]="'showcase-plan-' + tier.value">
                                    <span fuiRadioIndicator></span>
                                </button>
                                <label fuiFieldLabel [attr.for]="'showcase-plan-' + tier.value">{{ tier.name }}</label>
                                <span class="ms-auto text-sm text-palette-accent/85 tabular-nums">{{ tier.price }}{{ billing()[0] === "yearly" ? " / year" : " / month" }}</span>
                            </div>
                        }
                    </div>
                </section>

                <!-- Verify -->
                <section card heading="Verify your email" description="Enter the 6-digit code we sent.">
                    <div fuiOTPFieldRoot [length]="6" name="code" [class]="control">
                        @for (slot of code.slice(0, 3); track slot) {
                            <input fuiOTPFieldInput [attr.aria-label]="'Digit ' + (slot + 1) + ' of 6'" />
                        }
                        <div fuiOTPFieldSeparator></div>
                        @for (slot of code.slice(3); track slot) {
                            <input fuiOTPFieldInput [attr.aria-label]="'Digit ' + (slot + 1) + ' of 6'" />
                        }
                    </div>
                    <ng-container cardFooter>
                        <button fuiClickableButton variant="ghost" size="sm">Resend code</button>
                        <button fuiClickableButton size="sm" [class]="action + ' ms-auto'">Verify</button>
                    </ng-container>
                </section>

                <!-- Budget -->
                <section card heading="Monthly budget">
                    <div
                        fuiSliderRoot
                        [defaultValue]="2400"
                        [min]="0"
                        [max]="5000"
                        [step]="100"
                        locale="en-US"
                        [format]="budgetFormat"
                        [class]="control"
                    >
                        <div class="flex items-center justify-between">
                            <label fuiSliderLabel>Spend limit</label>
                            <output fuiSliderValue></output>
                        </div>
                        <div fuiSliderControl>
                            <div fuiSliderTrack>
                                <div fuiSliderIndicator></div>
                                <div fuiSliderThumb></div>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- Trial -->
                <div fuiAlertRoot>
                    <span fuiAlertIcon>
                        <svg lucideInfo></svg>
                    </span>
                    <div fuiAlertTitle>Your trial ends in 3 days</div>
                    <div fuiAlertDescription>Add a payment method to keep your projects and members.</div>
                    <div fuiAlertActions>
                        <button fuiClickableButton size="sm" [class]="action">Add payment method</button>
                    </div>
                </div>
            </div>

            <div class="flex flex-col gap-4">
                <!-- Revenue -->
                <section card heading="Revenue" description="Net revenue, last 6 months">
                    <ng-container cardAction>
                        <span fuiBadge variant="soft" [class]="action">
                            <svg lucideTrendingUp></svg>
                            18.2%
                        </span>
                    </ng-container>
                    <div fuiTabsRoot defaultValue="month" [class]="control">
                        <div fuiTabsList>
                            <button fuiTabsTab value="month">Month</button>
                            <button fuiTabsTab value="quarter">Quarter</button>
                            <button fuiTabsTab value="year">Year</button>
                            <span fuiTabsIndicator></span>
                        </div>
                    </div>
                    <div class="flex flex-col gap-0.5">
                        <span class="text-xs text-palette-accent/85">This month</span>
                        <span class="text-2xl font-semibold tabular-nums">$48,290</span>
                    </div>
                    <div fuiChart [class]="action + ' h-36'" [categories]="months" [option]="revenueOption"></div>
                </section>

                <!-- Storage -->
                <section card heading="Storage" description="6.4 of 10 GB used">
                    <div fuiProgressRoot [value]="64" aria-label="Storage used" [class]="action">
                        <div fuiProgressTrack>
                            <div fuiProgressIndicator></div>
                        </div>
                    </div>
                </section>

                <!-- Invoices -->
                <section card heading="Invoices" description="The last four.">
                    <ng-container cardAction>
                        <ng-container fuiTooltipProvider>
                            <ng-container fuiTooltipRoot>
                                <button
                                    fuiTooltipTrigger
                                    fuiClickableButton
                                    variant="icon"
                                    shape="square"
                                    size="sm"
                                    aria-label="Download all"
                                >
                                    <svg lucideDownload></svg>
                                </button>
                                <ng-template fuiTooltipContent>Download all</ng-template>
                            </ng-container>
                        </ng-container>
                    </ng-container>
                    <div fuiTableRoot>
                        <thead fuiTableHeader>
                            <tr fuiTableRow>
                                <th fuiTableHead>Invoice</th>
                                <th fuiTableHead>Status</th>
                                <th fuiTableHead class="text-end">Amount</th>
                                <th fuiTableHead>
                                    <span class="sr-only">Actions</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody fuiTableBody>
                            @for (invoice of invoices; track invoice.id) {
                                <tr fuiTableRow>
                                    <td fuiTableCell class="font-medium whitespace-nowrap">{{ invoice.id }}</td>
                                    <td fuiTableCell>
                                        <span fuiBadge variant="soft" [class]="statusPalette[invoice.status]">{{ invoice.status }}</span>
                                    </td>
                                    <td fuiTableCell class="text-end tabular-nums">{{ invoice.amount }}</td>
                                    <td fuiTableCell class="text-end">
                                        <ng-container fuiDropdownMenuRoot>
                                            <button
                                                fuiDropdownMenuTrigger
                                                fuiClickableButton
                                                variant="icon"
                                                shape="square"
                                                size="sm"
                                                [attr.aria-label]="'Actions for ' + invoice.id"
                                            >
                                                <svg lucideEllipsis></svg>
                                            </button>
                                            <ng-template fuiDropdownMenuContent align="end">
                                                <div fuiDropdownMenuItem>
                                                    <span>View</span>
                                                </div>
                                                <div fuiDropdownMenuItem>
                                                    <span>Download PDF</span>
                                                </div>
                                                <div fuiDropdownMenuSeparator></div>
                                                <div fuiDropdownMenuItem class="palette-danger">
                                                    <span>Void</span>
                                                </div>
                                            </ng-template>
                                        </ng-container>
                                    </td>
                                </tr>
                            }
                        </tbody>
                    </div>
                    <ng-container cardFooter>
                        <nav fuiPaginationRoot [class]="control + ' ms-auto'">
                            <ul fuiPaginationContent>
                                <li fuiPaginationItem>
                                    <a fuiPaginationPrevious href="?page=1" [disabled]="true"></a>
                                </li>
                                <li fuiPaginationItem>
                                    <a fuiPaginationLink href="?page=1" [active]="true">1</a>
                                </li>
                                <li fuiPaginationItem>
                                    <a fuiPaginationLink href="?page=2">2</a>
                                </li>
                                <li fuiPaginationItem>
                                    <a fuiPaginationNext href="?page=2"></a>
                                </li>
                            </ul>
                        </nav>
                    </ng-container>
                </section>

                <!-- Questions -->
                <section card heading="Questions">
                    <div fuiAccordionRoot>
                        @for (item of questions; track item.question) {
                            <div fuiAccordionItem>
                                <h3 fuiAccordionHeader>
                                    <button fuiAccordionTrigger>
                                        {{ item.question }}
                                        <svg lucideChevronDown class="size-4 shrink-0 transition-transform duration-200 group-data-panel-open:rotate-180"></svg>
                                    </button>
                                </h3>
                                <div fuiAccordionPanel>
                                    <div fuiAccordionContent>{{ item.answer }}</div>
                                </div>
                            </div>
                        }
                    </div>
                </section>
            </div>

            <div class="flex flex-col gap-4 sm:col-span-2 lg:col-span-1">
                <!-- Team -->
                <section card heading="Team" description="Who can see this workspace.">
                    <ul class="flex flex-col gap-3">
                        @for (member of team; track member.name) {
                            <li class="flex items-center gap-3">
                                <span fuiAvatarRoot class="size-8">
                                    <span fuiAvatarFallback>{{ member.initials }}</span>
                                </span>
                                <span class="min-w-0 flex-1 truncate text-sm font-medium">{{ member.name }}</span>
                                <span
                                    fuiBadge
                                    [variant]="member.role === 'Owner' ? 'solid' : 'outline'"
                                    [class]="member.role === 'Owner' ? action : ''"
                                >{{ member.role }}</span>
                            </li>
                        }
                    </ul>
                    <div class="flex flex-col gap-2">
                        <div class="flex justify-between text-xs text-palette-accent/85">
                            <span id="showcase-seats">Seats</span>
                            <span>3 of 5</span>
                        </div>
                        <div fuiProgressRoot [value]="60" aria-labelledby="showcase-seats" [class]="action">
                            <div fuiProgressTrack>
                                <div fuiProgressIndicator></div>
                            </div>
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                        <span fuiBadge variant="soft">Design</span>
                        <span fuiBadge variant="soft">Engineering</span>
                        <span fuiBadge variant="soft" class="palette-green">Active</span>
                    </div>
                    <ng-container cardFooter>
                        <!-- Invite -->
                        <ng-container fuiDialogRoot>
                            <button fuiDialogTrigger fuiClickableButton size="sm" [class]="action + ' w-full'">
                                <svg lucideUserPlus></svg>
                                Invite member
                            </button>
                            <ng-template fuiDialogPortal>
                                <div fuiDialogBackdrop></div>
                                <div fuiDialogContent>
                                    <div fuiDialogHeader>
                                        <h2 fuiDialogTitle>Invite a member</h2>
                                        <p fuiDialogDescription>They get an email with a link to join the workspace.</p>
                                    </div>
                                    <div fuiDialogBody [class]="control">
                                        <div fuiFieldRoot>
                                            <label fuiFieldLabel>Email</label>
                                            <div fuiFieldRow>
                                                <div fuiFieldBody>
                                                    <input fuiInput type="email" placeholder="grace@example.com" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div fuiDialogFooter>
                                        <button fuiDialogClose variant="outline" size="md">Cancel</button>
                                        <button fuiDialogClose variant="solid" size="md" [class]="action">Send invite</button>
                                    </div>
                                </div>
                            </ng-template>
                        </ng-container>
                    </ng-container>
                </section>

                <!-- Schedule -->
                <section card heading="Schedule" description="Pick a day for the kickoff.">
                    <div fuiCalendarTemplateSimple [defaultValue]="scheduleDay" [class]="control + ' self-center'"></div>
                </section>

                <!-- Feedback -->
                <section card heading="Feedback" description="How was the onboarding?">
                    <div fuiRatingTemplateSimple aria-label="Your rating" name="rating" [defaultValue]="4" [class]="action"></div>
                    <div fuiFieldRoot [class]="control">
                        <label fuiFieldLabel>Anything to add?</label>
                        <div fuiFieldRow>
                            <div fuiFieldBody>
                                <input fuiInput placeholder="The import was quick…" />
                            </div>
                        </div>
                    </div>
                    <ng-container cardFooter>
                        <button fuiClickableButton size="sm" [class]="action + ' ms-auto'">Send</button>
                    </ng-container>
                </section>
            </div>
        </div>
    `,
})
export default class ComponentShowcaseExample {
    protected readonly action = ACTION;
    protected readonly control = CONTROL;
    protected readonly plans = PLANS;
    protected readonly months = MONTHS;
    protected readonly team = TEAM;
    protected readonly tiers = TIERS;
    protected readonly invoices = INVOICES;
    protected readonly statusPalette = STATUS_PALETTE;
    protected readonly code = CODE;
    protected readonly questions = QUESTIONS;
    protected readonly notifications = NOTIFICATIONS;
    protected readonly revenueOption = REVENUE_OPTION;
    protected readonly budgetFormat = BUDGET_FORMAT;
    protected readonly scheduleDay = nextWeek();
    protected readonly billing = signal<string[]>(["yearly"]);

    // The billing period always keeps one choice: pressing the pressed toggle
    // again is refused (React's `next.length && setBilling(next)`).
    protected setBilling(next: string[]): void {
        if (next.length) this.billing.set(next);
    }
}
