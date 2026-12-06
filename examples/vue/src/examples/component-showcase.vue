<script setup lang="ts">
import {
    ChevronDownIcon,
    DownloadIcon,
    InfoIcon,
    MailIcon,
    MoreHorizontalIcon,
    TrendingUpIcon,
    UserPlusIcon,
} from "@lucide/vue";
import { defineComponent, h, ref } from "vue";
import { Badge } from "#/components/atoms/badge";
import { Clickable } from "#/components/atoms/clickable";
import { Input } from "#/components/atoms/fields";
import { Text } from "#/components/atoms/text";
import { foundation } from "#/components/families/foundation";
import { Accordion } from "#/components/ui/accordion";
import { Alert } from "#/components/ui/alert";
import { Avatar } from "#/components/ui/avatar";
import { Calendar } from "#/components/ui/calendar";
import { Chart } from "#/components/ui/chart";
import { Checkbox } from "#/components/ui/checkbox";
import { Dialog } from "#/components/ui/dialog";
import { DropdownMenu } from "#/components/ui/dropdown-menu";
import { Field } from "#/components/ui/field";
import { OTPField } from "#/components/ui/otp-field";
import { Pagination } from "#/components/ui/pagination";
import { Progress } from "#/components/ui/progress";
import { Radio, RadioGroup } from "#/components/ui/radio";
import { Rating } from "#/components/ui/rating";
import { Select } from "#/components/ui/select";
import { Slider } from "#/components/ui/slider";
import { Switch } from "#/components/ui/switch";
import { Table } from "#/components/ui/table";
import { Tabs } from "#/components/ui/tabs";
import { Toggle } from "#/components/ui/toggle";
import { ToggleGroup } from "#/components/ui/toggle-group";
import { Tooltip } from "#/components/ui/tooltip";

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

const REVENUE_OPTION = {
    grid: { left: 0, right: 0, top: 8, bottom: 20 },
    yAxis: { show: false },
    series: [
        {
            type: "bar" as const,
            barWidth: "60%",
            itemStyle: { borderRadius: 4 },
            data: [31, 36, 34, 41, 40, 48],
        },
    ],
};

const billing = ref<string[]>(["yearly"]);
const SCHEDULE_DAY = nextWeek();

// Card — a titled panel with an optional action, body and footer (the
// `#action` and `#footer` slots).
const Card = defineComponent({
    props: {
        title: { type: String, required: true },
        description: { type: String, default: undefined },
    },
    setup(props, { slots }) {
        return () =>
            h("section", { class: `${foundation.panel()} flex flex-col overflow-hidden shadow-sm` }, [
                h("header", { class: "flex items-start justify-between gap-3 px-5 pt-5" }, [
                    h("div", { class: "flex min-w-0 flex-col gap-1" }, [
                        h(Text.Heading, { as: "h3", class: "text-sm" }, () => props.title),
                        props.description
                            ? h("p", { class: "text-xs text-palette-accent/85" }, props.description)
                            : null,
                    ]),
                    slots.action?.(),
                ]),
                h("div", { class: "flex flex-col gap-4 px-5 py-4" }, slots.default?.()),
                slots.footer
                    ? h(
                          "footer",
                          { class: "flex items-center gap-2 border-t border-palette-line px-5 py-3" },
                          slots.footer(),
                      )
                    : null,
            ]);
    },
});
</script>

<template>
    <div class="palette-surface grid w-full gap-4 bg-palette-base text-palette-contrast sm:grid-cols-2 lg:grid-cols-3">
        <div class="flex flex-col gap-4">
            <!-- Sign up -->
            <Card title="Create an account" description="Start your 14-day trial.">
                <div :class="`${CONTROL} flex flex-col gap-4`">
                    <Field.Root>
                        <Field.Label>Email</Field.Label>
                        <Field.Row>
                            <Field.Body>
                                <Field.Inset>
                                    <MailIcon class="size-4" />
                                </Field.Inset>
                                <Input type="email" placeholder="ada@example.com" />
                            </Field.Body>
                        </Field.Row>
                    </Field.Root>
                    <Field.Root>
                        <Field.Label>Plan</Field.Label>
                        <Select.Root default-value="Team">
                            <Select.Trigger>
                                <Select.Value />
                            </Select.Trigger>
                            <Select.Content>
                                <Select.Item v-for="plan in PLANS" :key="plan" :value="plan">{{ plan }}</Select.Item>
                            </Select.Content>
                        </Select.Root>
                    </Field.Root>
                    <Field.ChoiceRoot>
                        <Checkbox.Root id="showcase-terms" default-checked>
                            <Checkbox.Indicator />
                        </Checkbox.Root>
                        <Field.Label for="showcase-terms">I agree to the terms</Field.Label>
                    </Field.ChoiceRoot>
                </div>
                <template #footer>
                    <Clickable.Button variant="outline" size="sm">Sign in</Clickable.Button>
                    <Clickable.Button size="sm" :class="`${ACTION} ms-auto`">Get started</Clickable.Button>
                </template>
            </Card>

            <!-- Notifications -->
            <Card title="Notifications">
                <div :class="`${CONTROL} flex flex-col gap-3`">
                    <Field.ChoiceRoot v-for="item in NOTIFICATIONS" :key="item.id" class="justify-between">
                        <Field.Label :for="item.id">{{ item.label }}</Field.Label>
                        <Switch.Root :id="item.id" :default-checked="item.on">
                            <Switch.Thumb />
                        </Switch.Root>
                    </Field.ChoiceRoot>
                </div>
            </Card>

            <!-- Plan -->
            <Card title="Plan" description="Billed per seat.">
                <template #action>
                    <ToggleGroup
                        aria-label="Billing period"
                        :value="billing"
                        :class="CONTROL"
                        @update:value="(next: string[]) => next.length && (billing = next)"
                    >
                        <Toggle value="monthly" size="sm">Monthly</Toggle>
                        <Toggle value="yearly" size="sm">Yearly</Toggle>
                    </ToggleGroup>
                </template>
                <RadioGroup default-value="team" aria-label="Plan" :class="CONTROL">
                    <Field.ChoiceRoot v-for="tier in TIERS" :key="tier.value">
                        <Radio.Root :value="tier.value" :id="`showcase-plan-${tier.value}`">
                            <Radio.Indicator />
                        </Radio.Root>
                        <Field.Label :for="`showcase-plan-${tier.value}`">{{ tier.name }}</Field.Label>
                        <span class="ms-auto text-sm text-palette-accent/85 tabular-nums">{{
                            tier.price + (billing[0] === "yearly" ? " / year" : " / month")
                        }}</span>
                    </Field.ChoiceRoot>
                </RadioGroup>
            </Card>

            <!-- Verify -->
            <Card title="Verify your email" description="Enter the 6-digit code we sent.">
                <OTPField.Root :length="6" name="code" :class="CONTROL">
                    <OTPField.Input v-for="slot in CODE.slice(0, 3)" :key="slot" :aria-label="`Digit ${slot + 1} of 6`" />
                    <OTPField.Separator />
                    <OTPField.Input v-for="slot in CODE.slice(3)" :key="slot" :aria-label="`Digit ${slot + 1} of 6`" />
                </OTPField.Root>
                <template #footer>
                    <Clickable.Button variant="ghost" size="sm">Resend code</Clickable.Button>
                    <Clickable.Button size="sm" :class="`${ACTION} ms-auto`">Verify</Clickable.Button>
                </template>
            </Card>

            <!-- Budget -->
            <Card title="Monthly budget">
                <Slider.Root
                    :default-value="2400"
                    :min="0"
                    :max="5000"
                    :step="100"
                    locale="en-US"
                    :format="{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }"
                    :class="CONTROL"
                >
                    <div class="flex items-center justify-between">
                        <Slider.Label>Spend limit</Slider.Label>
                        <Slider.Value />
                    </div>
                    <Slider.Control>
                        <Slider.Track>
                            <Slider.Indicator />
                            <Slider.Thumb />
                        </Slider.Track>
                    </Slider.Control>
                </Slider.Root>
            </Card>

            <!-- Trial -->
            <Alert.Root>
                <Alert.Icon>
                    <InfoIcon />
                </Alert.Icon>
                <Alert.Title>Your trial ends in 3 days</Alert.Title>
                <Alert.Description>Add a payment method to keep your projects and members.</Alert.Description>
                <Alert.Actions>
                    <Clickable.Button size="sm" :class="ACTION">Add payment method</Clickable.Button>
                </Alert.Actions>
            </Alert.Root>
        </div>

        <div class="flex flex-col gap-4">
            <!-- Revenue -->
            <Card title="Revenue" description="Net revenue, last 6 months">
                <template #action>
                    <Badge variant="soft" :class="ACTION">
                        <TrendingUpIcon />
                        18.2%
                    </Badge>
                </template>
                <Tabs.Root default-value="month" :class="CONTROL">
                    <Tabs.List>
                        <Tabs.Tab value="month">Month</Tabs.Tab>
                        <Tabs.Tab value="quarter">Quarter</Tabs.Tab>
                        <Tabs.Tab value="year">Year</Tabs.Tab>
                        <Tabs.Indicator />
                    </Tabs.List>
                </Tabs.Root>
                <div class="flex flex-col gap-0.5">
                    <span class="text-xs text-palette-accent/85">This month</span>
                    <span class="text-2xl font-semibold tabular-nums">$48,290</span>
                </div>
                <Chart :class="`${ACTION} h-36`" :categories="MONTHS" :option="REVENUE_OPTION" />
            </Card>

            <!-- Storage -->
            <Card title="Storage" description="6.4 of 10 GB used">
                <Progress.Root :value="64" aria-label="Storage used" :class="ACTION">
                    <Progress.Track>
                        <Progress.Indicator />
                    </Progress.Track>
                </Progress.Root>
            </Card>

            <!-- Invoices -->
            <Card title="Invoices" description="The last four.">
                <template #action>
                    <Tooltip.Provider>
                        <Tooltip.Root>
                            <Tooltip.Trigger
                                :as="Clickable.Button"
                                variant="icon"
                                shape="square"
                                size="sm"
                                aria-label="Download all"
                            >
                                <DownloadIcon />
                            </Tooltip.Trigger>
                            <Tooltip.Content>Download all</Tooltip.Content>
                        </Tooltip.Root>
                    </Tooltip.Provider>
                </template>
                <Table.Root>
                    <Table.Header>
                        <Table.Row>
                            <Table.Head>Invoice</Table.Head>
                            <Table.Head>Status</Table.Head>
                            <Table.Head class="text-end">Amount</Table.Head>
                            <Table.Head>
                                <span class="sr-only">Actions</span>
                            </Table.Head>
                        </Table.Row>
                    </Table.Header>
                    <Table.Body>
                        <Table.Row v-for="invoice in INVOICES" :key="invoice.id">
                            <Table.Cell class="font-medium whitespace-nowrap">{{ invoice.id }}</Table.Cell>
                            <Table.Cell>
                                <Badge variant="soft" :class="STATUS_PALETTE[invoice.status]">{{ invoice.status }}</Badge>
                            </Table.Cell>
                            <Table.Cell class="text-end tabular-nums">{{ invoice.amount }}</Table.Cell>
                            <Table.Cell class="text-end">
                                <DropdownMenu.Root>
                                    <DropdownMenu.Trigger
                                        :as="Clickable.Button"
                                        variant="icon"
                                        shape="square"
                                        size="sm"
                                        :aria-label="`Actions for ${invoice.id}`"
                                    >
                                        <MoreHorizontalIcon />
                                    </DropdownMenu.Trigger>
                                    <DropdownMenu.Content align="end">
                                        <DropdownMenu.Item>
                                            <span>View</span>
                                        </DropdownMenu.Item>
                                        <DropdownMenu.Item>
                                            <span>Download PDF</span>
                                        </DropdownMenu.Item>
                                        <DropdownMenu.Separator />
                                        <DropdownMenu.Item class="palette-danger">
                                            <span>Void</span>
                                        </DropdownMenu.Item>
                                    </DropdownMenu.Content>
                                </DropdownMenu.Root>
                            </Table.Cell>
                        </Table.Row>
                    </Table.Body>
                </Table.Root>
                <template #footer>
                    <Pagination.Root :class="`${CONTROL} ms-auto`">
                        <Pagination.Content>
                            <Pagination.Item>
                                <Pagination.Previous href="?page=1" disabled />
                            </Pagination.Item>
                            <Pagination.Item>
                                <Pagination.Link href="?page=1" active>1</Pagination.Link>
                            </Pagination.Item>
                            <Pagination.Item>
                                <Pagination.Link href="?page=2">2</Pagination.Link>
                            </Pagination.Item>
                            <Pagination.Item>
                                <Pagination.Next href="?page=2" />
                            </Pagination.Item>
                        </Pagination.Content>
                    </Pagination.Root>
                </template>
            </Card>

            <!-- Questions -->
            <Card title="Questions">
                <Accordion.Root>
                    <Accordion.Item v-for="item in QUESTIONS" :key="item.question">
                        <Accordion.Header>
                            <Accordion.Trigger>
                                {{ item.question }}
                                <ChevronDownIcon class="size-4 shrink-0 transition-transform duration-200 group-data-panel-open:rotate-180" />
                            </Accordion.Trigger>
                        </Accordion.Header>
                        <Accordion.Panel>
                            <Accordion.Content>{{ item.answer }}</Accordion.Content>
                        </Accordion.Panel>
                    </Accordion.Item>
                </Accordion.Root>
            </Card>
        </div>

        <div class="flex flex-col gap-4 sm:col-span-2 lg:col-span-1">
            <!-- Team -->
            <Card title="Team" description="Who can see this workspace.">
                <ul class="flex flex-col gap-3">
                    <li v-for="member in TEAM" :key="member.name" class="flex items-center gap-3">
                        <Avatar.Root class="size-8">
                            <Avatar.Fallback>{{ member.initials }}</Avatar.Fallback>
                        </Avatar.Root>
                        <span class="min-w-0 flex-1 truncate text-sm font-medium">{{ member.name }}</span>
                        <Badge
                            :variant="member.role === 'Owner' ? 'solid' : 'outline'"
                            :class="member.role === 'Owner' ? ACTION : undefined"
                            >{{ member.role }}</Badge
                        >
                    </li>
                </ul>
                <div class="flex flex-col gap-2">
                    <div class="flex justify-between text-xs text-palette-accent/85">
                        <span id="showcase-seats">Seats</span>
                        <span>3 of 5</span>
                    </div>
                    <Progress.Root :value="60" aria-labelledby="showcase-seats" :class="ACTION">
                        <Progress.Track>
                            <Progress.Indicator />
                        </Progress.Track>
                    </Progress.Root>
                </div>
                <div class="flex flex-wrap gap-1.5">
                    <Badge variant="soft">Design</Badge>
                    <Badge variant="soft">Engineering</Badge>
                    <Badge variant="soft" class="palette-green">Active</Badge>
                </div>
                <template #footer>
                    <!-- Invite -->
                    <Dialog.Root>
                        <Dialog.Trigger :as="Clickable.Button" size="sm" :class="`${ACTION} w-full`">
                            <UserPlusIcon />
                            Invite member
                        </Dialog.Trigger>
                        <Dialog.Portal>
                            <Dialog.Backdrop />
                            <Dialog.Content>
                                <Dialog.Header>
                                    <Dialog.Title>Invite a member</Dialog.Title>
                                    <Dialog.Description>
                                        They get an email with a link to join the workspace.
                                    </Dialog.Description>
                                </Dialog.Header>
                                <Dialog.Body :class="CONTROL">
                                    <Field.Root>
                                        <Field.Label>Email</Field.Label>
                                        <Field.Row>
                                            <Field.Body>
                                                <Input type="email" placeholder="grace@example.com" />
                                            </Field.Body>
                                        </Field.Row>
                                    </Field.Root>
                                </Dialog.Body>
                                <Dialog.Footer>
                                    <Dialog.Close variant="outline" size="md">Cancel</Dialog.Close>
                                    <Dialog.Close variant="solid" size="md" :class="ACTION">Send invite</Dialog.Close>
                                </Dialog.Footer>
                            </Dialog.Content>
                        </Dialog.Portal>
                    </Dialog.Root>
                </template>
            </Card>

            <!-- Schedule -->
            <Card title="Schedule" description="Pick a day for the kickoff.">
                <Calendar.Template.Simple :default-value="SCHEDULE_DAY" :class="`${CONTROL} self-center`" />
            </Card>

            <!-- Feedback -->
            <Card title="Feedback" description="How was the onboarding?">
                <Rating.Template.Simple aria-label="Your rating" name="rating" :default-value="4" :class="ACTION" />
                <Field.Root :class="CONTROL">
                    <Field.Label>Anything to add?</Field.Label>
                    <Field.Row>
                        <Field.Body>
                            <Input placeholder="The import was quick…" />
                        </Field.Body>
                    </Field.Row>
                </Field.Root>
                <template #footer>
                    <Clickable.Button size="sm" :class="`${ACTION} ms-auto`">Send</Clickable.Button>
                </template>
            </Card>
        </div>
    </div>
</template>
