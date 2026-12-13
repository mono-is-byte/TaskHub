import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import {
  IconAuditLog,
  IconBell,
  IconCalendar,
  IconChart,
  IconClipboardCheck,
  IconHistory,
  IconHome,
  IconKey,
  IconListChecks,
  IconLock,
  IconPause,
  IconPlay,
  IconSliders,
  IconTrendUp,
  IconUsers,
} from "@/components/icons";

/**
 * Public landing page (see `src/proxy.ts`): signed-out visitors get this at `/`,
 * signed-in users still get the dashboard. Static - reads no cookies, so it is
 * prerendered and cheap for a crawler to fetch.
 *
 * Everything on this page is taken from `docs/README.md` and the app's own
 * design tokens (`src/app/globals.css`): brand #708AF4 / #EDC211, the real
 * status colours, the real views, roles and exports. No invented features.
 */

const TITLE = "TaskHub - Team Task Tracker with Kanban, Timeline & Workload";
const DESCRIPTION =
  "TaskHub is a self-hosted team task tracker: Kanban board, inline-editable table, timeline, calendar, workload and reports, with per-project roles, field-level permissions, stage timers and Excel/PDF export.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: TITLE,
    description: DESCRIPTION,
  },
};

/* ── Content, straight from the README ─────────────────────────────────── */

const VIEWS = [
  {
    icon: IconListChecks,
    name: "Board",
    meta: "Drag & drop",
    body: "Move a card between statuses, quick-add inside a column, and the column counts update as you go.",
  },
  {
    icon: IconSliders,
    name: "Table",
    meta: "Inline edit",
    body: "Edit dates and estimates in place, resize columns, filter, and the hidden-column layout comes back next visit.",
  },
  {
    icon: IconTrendUp,
    name: "Timeline",
    meta: "Day · Week · Month",
    body: "A today marker and a fit-to-project button; bars run from each task's start date to its due date.",
  },
  {
    icon: IconCalendar,
    name: "Calendar",
    meta: "My · All",
    body: "Month or week across projects, with weekly holidays, public holidays and working-day exceptions tinted apart.",
  },
  {
    icon: IconChart,
    name: "Workload",
    meta: "Hours per day",
    body: "Per-project and per-user capacity, minus the days that do not count: 14 h over five days is 2.8 h a day.",
  },
  {
    icon: IconHome,
    name: "Dashboard",
    meta: "KPIs",
    body: "Total, completed, in progress, pending and overdue, plus by-status, by-priority and by-member breakdowns.",
  },
  {
    icon: IconClipboardCheck,
    name: "Reports",
    meta: "PDF",
    body: "Estimate versus actual, open tasks per assignee, overdue work, and a QA queue per tester.",
  },
  {
    icon: IconHistory,
    name: "Archive",
    meta: "Derived",
    body: "A filtered view of Done tasks, not a second store. Reopen a task and it leaves the archive again.",
  },
] as const;

/** The five default statuses, with the colours the app already uses. */
const FLOW = [
  { name: "To do", color: "var(--status-todo)" },
  { name: "In progress", color: "var(--status-inprogress)" },
  { name: "Development done", color: "var(--status-devdone)" },
  { name: "In testing", color: "var(--status-testing)" },
  { name: "Done", color: "var(--status-completed)" },
] as const;

const ROLES = [
  {
    name: "Project manager",
    body: "Tasks, estimates, workflow, automation, members and reports for the project.",
  },
  {
    name: "Developer",
    body: "Works on assigned tasks, edits their own fields, moves status and comments.",
  },
  {
    name: "QA / tester",
    body: "Moves work through testing and writes feedback without edit rights elsewhere.",
  },
  {
    name: "Viewer / stakeholder",
    body: "Read-only access to the views and the reports.",
  },
] as const;

const REPORTS = [
  "Status distribution and completion",
  "Open tasks per assignee",
  "QA queue - in testing per tester",
  "Estimate versus actual hours",
  "Overdue work, across projects",
] as const;

const TASKS = [
  {
    column: "To do",
    dot: "var(--status-todo)",
    count: 2,
    cards: [
      { title: "Offline sync retry", meta: "12 Nov · 6h", who: "Person A" },
      { title: "Invite acceptance screen", meta: "14 Nov · 4h", who: "Person B" },
    ],
  },
  {
    column: "In progress",
    dot: "var(--status-inprogress)",
    count: 2,
    cards: [
      { title: "Workload week split", meta: "11 Nov · 14h", who: "Person C" },
      { title: "Audit log filters", meta: "17 Nov · 8h", who: "Person B" },
    ],
  },
  {
    column: "Done",
    dot: "var(--status-completed)",
    count: 1,
    cards: [{ title: "Holiday exceptions", meta: "09 Nov · 3h", who: "Person A" }],
  },
] as const;

const WEEK = [
  { name: "Person A", planned: 5.7, capacity: 14.3 },
  { name: "Person B", planned: 12, capacity: 12 },
  { name: "Person C", planned: 18, capacity: 8 },
];

const PLATFORM = [
  "Light and dark theme, remembered per device",
  "Collapsible sidebar, down to an icon rail",
  "Installable PWA",
  "Bangla-safe search, NFC-normalised",
  "Excel and CSV import, PDF export",
  "Keyboard: / to search, Esc to close",
] as const;

/* ── Page ──────────────────────────────────────────────────────────────── */

export default function WelcomePage() {
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "TaskHub",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: DESCRIPTION,
    offers: { "@type": "Offer", price: "0", priceCurrency: "BDT" },
    featureList: VIEWS.map((v) => `${v.name}: ${v.body}`),
  };

  return (
    <div className="thl min-h-dvh" style={{ backgroundColor: "var(--canvas)", color: "var(--text)" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
      />
      <style>{`
        .thl {
          /* Small text uses a darker indigo: #708AF4 is a fill, not ink. */
          --accent-ink: #3F51C0;
          --cta-bg: #4F63D2;
          --cta-bg-hover: #4254BE;
          --cta-fg: #FFFFFF;
          --mark: rgba(237, 194, 17, 0.55);
        }
        .dark .thl {
          --accent-ink: #AFC0FF;
          --cta-bg: #8EA3F7;
          --cta-bg-hover: #A3B4FF;
          --cta-fg: #0B1220;
          --mark: rgba(237, 194, 17, 0.22);
        }
        .thl-head { background-color: color-mix(in srgb, var(--canvas) 88%, transparent); }
        .thl-cta { background-color: var(--cta-bg); color: var(--cta-fg); }
        .thl-cta:hover { background-color: var(--cta-bg-hover); }
        .thl-ghost { border: 1px solid var(--line-strong); color: var(--text-secondary); }
        .thl-ghost:hover { background-color: var(--accent-soft); border-color: var(--accent-border); color: var(--text); }
        .thl-nav-link:hover { background-color: var(--accent-soft); }
        .thl-nav-link.thl-nav-active { background-color: var(--accent-soft); color: var(--accent-ink); font-weight: 600; }
        .thl-card { border: 1px solid var(--line); background-color: var(--surface-elevated); transition: border-color .18s ease, background-color .18s ease; }
        .thl-card:hover { border-color: color-mix(in srgb, var(--brand-accent) 70%, transparent); background-color: color-mix(in srgb, var(--brand-accent) 12%, var(--surface-elevated)); }
        .thl-mark { background-image: linear-gradient(transparent 66%, var(--mark) 66%); }
        @media (prefers-reduced-motion: no-preference) {
          .thl-rise { animation: thl-rise .5s cubic-bezier(.22,.61,.36,1) backwards; }
          @keyframes thl-rise {
            from { transform: translateY(10px); }
            to { transform: none; }
          }
        }
      `}</style>

      <header
        className="thl-head sticky top-0 z-20 border-b backdrop-blur"
        style={{ borderColor: "var(--line)" }}
      >
        <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-4 px-6 py-3.5 sm:px-10">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/logo/taskhub-full.svg"
              alt="TaskHub"
              width={844}
              height={369}
              unoptimized
              priority
              className="h-11 w-auto object-contain"
            />
          </Link>

          <nav
            className="hidden items-center gap-1 text-[12px] md:flex lg:gap-1.5 lg:text-[13px]"
            style={{ color: "var(--text-secondary)" }}
          >
            <a href="#views" suppressHydrationWarning className="thl-nav-link rounded-full px-1.5 py-1.5 transition-colors hover:text-[var(--text)] lg:px-3">Views</a>
            <a href="#workflow" suppressHydrationWarning className="thl-nav-link rounded-full px-1.5 py-1.5 transition-colors hover:text-[var(--text)] lg:px-3">Workflow</a>
            <a href="#time" suppressHydrationWarning className="thl-nav-link rounded-full px-1.5 py-1.5 transition-colors hover:text-[var(--text)] lg:px-3">Time</a>
            <a href="#reports" suppressHydrationWarning className="thl-nav-link rounded-full px-1.5 py-1.5 transition-colors hover:text-[var(--text)] lg:px-3">Reports</a>
            <a href="#collaboration" suppressHydrationWarning className="thl-nav-link rounded-full px-1.5 py-1.5 transition-colors hover:text-[var(--text)] lg:px-3">Collaboration</a>
            <a href="#self-hosted" suppressHydrationWarning className="thl-nav-link rounded-full px-1.5 py-1.5 transition-colors hover:text-[var(--text)] lg:px-3">Self-hosted</a>
          </nav>

          <Link
            href="/login"
            className="thl-cta rounded-lg px-5 py-2.5 text-[14px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ outlineColor: "var(--focus-ring)" }}
          >
            Sign in
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1320px] flex-col gap-4 px-2 py-3 sm:gap-6 sm:px-4 sm:py-6">
        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <section className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[360px]"
            style={{ background: "radial-gradient(90% 100% at 8% 0%, var(--accent-soft) 0%, transparent 70%)" }}
          />
          <div>
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-8">
              <div>
                <p
                  className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] font-medium"
                  style={{ color: "var(--accent-ink)" }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--brand-primary)" }} />
                  Self-hosted · invite-only · MIT
                </p>

                <h1 className="mt-3 text-[32px] font-semibold leading-[1.06] tracking-[-0.025em] sm:text-[44px] lg:text-[50px]">
                  Plan work by the <span className="thl-mark px-0.5">date</span> and the{" "}
                  <span className="thl-mark px-0.5">hour</span>
                </h1>

                <p
                  className="mt-4 text-justify text-[15px] leading-[1.65]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Every task carries a start, a due date and an estimate. The board, table, timeline,
                  calendar and workload read the same rows, so the hours you promised are the hours
                  the team is booked for.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href="/login"
                    className="thl-cta rounded-lg px-4 py-2.5 text-[13.5px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{ outlineColor: "var(--focus-ring)" }}
                  >
                    Sign in to your workspace
                  </Link>
                  <a
                    href="#views"
                    className="thl-ghost rounded-lg px-4 py-2.5 text-[13.5px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{ outlineColor: "var(--focus-ring)" }}
                  >
                    See what is inside
                  </a>
                </div>

                <p className="mt-3.5 text-[12.5px]" style={{ color: "var(--muted)" }}>
                  Accounts are created by an administrator - there is no public sign-up.
                </p>
              </div>

              {/* The product, as it is: a board and the week under it. */}
              <div className="thl-rise" aria-hidden="true">
                <div
                  className="overflow-hidden rounded-[14px] border"
                  style={{
                    borderColor: "var(--line)",
                    backgroundColor: "var(--surface)",
                    boxShadow: "var(--shadow-lg)",
                  }}
                >
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3"
                    style={{ borderColor: "var(--line)" }}
                  >
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-[10.5px]" style={{ color: "var(--muted)" }}>
                        MAP
                      </span>
                      <span className="font-mono text-[10.5px] tabular-nums" style={{ color: "var(--muted)" }}>
                        5 tasks · 35 h
                      </span>
                    </div>
                    <div className="flex items-center gap-3.5 text-[11.5px]" style={{ color: "var(--muted)" }}>
                      <span className="font-medium" style={{ color: "var(--text)" }}>Board</span>
                      <span>Table</span>
                      <span className="hidden sm:inline">Workload</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3.5 sm:grid-cols-3 sm:p-4">
                    {TASKS.map((task, index) => (
                      <div
                        key={task.column}
                        className={index === 2 ? "hidden sm:block" : undefined}
                      >
                        <p
                          className="flex items-center gap-1.5 text-[11px] font-medium"
                          style={{ color: "var(--muted)" }}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: task.dot }}
                          />
                          {task.column}
                          <span className="font-mono tabular-nums">{task.count}</span>
                        </p>
                        <div className="mt-2 space-y-2">
                          {task.cards.map((card) => (
                            <div
                              key={card.title}
                              className="rounded-[10px] border px-2.5 py-2"
                              style={{
                                borderColor: "var(--line)",
                                backgroundColor: "var(--surface-strong)",
                              }}
                            >
                              <p className="text-[11.5px] leading-snug">{card.title}</p>
                              <div className="mt-1 flex items-center justify-between gap-2">
                                <span
                                  className="font-mono text-[10px] tabular-nums"
                                  style={{ color: "var(--muted)" }}
                                >
                                  {card.meta}
                                </span>
                                <span className="text-[10px]" style={{ color: "var(--muted)" }}>
                                  {card.who}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t px-4 py-3.5" style={{ borderColor: "var(--line)" }}>
                    <div className="flex items-baseline justify-between">
                      <span className="text-[11px] font-medium">Workload · this week</span>
                      <span className="font-mono text-[10.5px] tabular-nums" style={{ color: "var(--muted)" }}>
                        08–14 Dec
                      </span>
                    </div>
                    <div className="mt-2.5 space-y-2">
                      {WEEK.map((person) => {
                        const over = person.planned > person.capacity;
                        const width = Math.min(100, (person.planned / 20) * 100);
                        return (
                          <div key={person.name} className="flex items-center gap-2.5">
                            <span
                              className="w-12 shrink-0 text-[11px]"
                              style={{ color: "var(--text-secondary)" }}
                            >
                              {person.name}
                            </span>
                            <span
                              className="relative h-1.5 flex-1 overflow-hidden rounded-full"
                              style={{ backgroundColor: "var(--line)" }}
                            >
                              <span
                                className="absolute inset-y-0 left-0 rounded-full"
                                style={{
                                  width: `${width}%`,
                                  backgroundColor: over ? "var(--brand-accent)" : "var(--brand-primary)",
                                }}
                              />
                            </span>
                            <span
                              className="w-[74px] shrink-0 text-right font-mono text-[10px] tabular-nums"
                              style={{ color: over ? "var(--text)" : "var(--muted)" }}
                            >
                              {person.planned} / {person.capacity} h
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <p
                      className="mt-2.5 flex items-center gap-2 border-t pt-2 text-[10.5px]"
                      style={{ borderColor: "var(--line)", color: "var(--muted)" }}
                    >
                      <span
                        className="rounded px-1.5 py-0.5 font-medium"
                        style={{
                          backgroundColor: "var(--brand-accent)",
                          color: "var(--text-on-accent)",
                        }}
                      >
                        Over
                      </span>
                      Person C is booked for 18 h against 8 h of capacity
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Views ────────────────────────────────────────────────────── */}
        <section
          id="views"
          className="scroll-mt-[88px] rounded-[16px] border shadow-sm"
          style={{ borderColor: "var(--line)", backgroundColor: "var(--surface)", boxShadow: "var(--shadow-sm)" }}
        >
          <div className="px-4 py-10 sm:px-6 sm:py-12">
            <div className="max-w-[62ch]">
              <h2 className="text-[22px] font-semibold tracking-[-0.015em] sm:text-[27px]">
                One task store
              </h2>
              <p
                className="mt-2 text-[13.5px] leading-[1.65]"
                style={{ color: "var(--text-secondary)" }}
              >
                Board, table, timeline, calendar, workload, dashboard, reports and archive read and write
                the same rows. A change in one view appears in the others, with no imports and no
                duplicate tasks.
              </p>
            </div>

            <div className="mt-6 grid gap-x-4 gap-y-6 py-4 sm:grid-cols-2 sm:py-6 lg:grid-cols-4">
              {VIEWS.map(({ icon: Icon, name, meta, body }) => (
                <article key={name} className="thl-card rounded-[12px] p-4 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <Icon className="h-5 w-5" style={{ color: "var(--brand-primary)" }} />
                    <span className="font-mono text-[10px]" style={{ color: "var(--muted)" }}>
                      {meta}
                    </span>
                  </div>
                  <h3 className="mt-3.5 text-[14px] font-medium">{name}</h3>
                  <p
                    className="mt-1.5 text-[12.5px] leading-[1.6]"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── Workflow, roles, rules ───────────────────────────────────── */}
        <section id="workflow" className="scroll-mt-[88px] rounded-[16px] border" style={{ borderColor: "var(--line)", backgroundColor: "var(--surface)", boxShadow: "var(--shadow-sm)" }}>
          <div className="px-4 py-10 sm:px-6 sm:py-12">
            <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
              <div>
                <p className="font-mono text-[11px]" style={{ color: "var(--accent-ink)" }}>
                  Workflow
                </p>
                <h2 className="mt-2.5 text-[24px] font-semibold tracking-[-0.015em] sm:text-[30px]">
                  Statuses, roles and rules are yours to set
                </h2>
                <p
                  className="mt-3.5 max-w-[50ch] text-[14px] leading-[1.7]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Each project keeps its own workflow. A move is allowed only where a transition row
                  exists, with the roles that may take it - so QA can advance testing without gaining
                  edit rights anywhere else.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-2">
                  {FLOW.map((status, index) => (
                    <span key={status.name} className="flex items-center gap-2">
                      {index > 0 && (
                        <span aria-hidden="true" style={{ color: "var(--line-strong)" }}>
                          →
                        </span>
                      )}
                      <span
                        className="inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11.5px]"
                        style={{ borderColor: "var(--line)", backgroundColor: "var(--surface-strong)" }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: status.color }}
                        />
                        {status.name}
                      </span>
                    </span>
                  ))}
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {[
                    { icon: IconLock, title: "Field rules", body: "Hidden, read-only or editable per role." },
                    { icon: IconUsers, title: "Multiple roles", body: "Hold several per project; permissions are the union." },
                    { icon: IconKey, title: "Server-side", body: "Every endpoint checks, the UI only hides." },
                  ].map(({ icon: Icon, title, body }) => (
                    <div
                      key={title}
                      className="thl-card rounded-[10px] p-3"
                    >
                      <div className="flex items-center gap-1.5">
                        <Icon className="h-3.5 w-3.5" style={{ color: "var(--brand-primary)" }} />
                        <span className="text-[12px] font-medium">{title}</span>
                      </div>
                      <p className="mt-1 text-[11.5px] leading-[1.5]" style={{ color: "var(--muted)" }}>
                        {body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="thl-card rounded-[12px] border"
                style={{ backgroundColor: "var(--surface)" }}
              >
                <div
                  className="flex items-baseline justify-between border-b px-4 py-3"
                  style={{ borderColor: "var(--line)" }}
                >
                  <span className="text-[12.5px] font-medium">Project roles</span>
                  <span className="font-mono text-[10.5px]" style={{ color: "var(--muted)" }}>
                    MAP
                  </span>
                </div>
                <ul>
                  {ROLES.map((role, index) => (
                    <li
                      key={role.name}
                      className="flex gap-3 px-4 py-3"
                      style={{ borderTop: index === 0 ? undefined : "1px solid var(--line)" }}
                    >
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            index === 0 ? "var(--brand-primary)" : "var(--line-strong)",
                        }}
                      />
                      <div>
                        <p className="text-[12.5px] font-medium">{role.name}</p>
                        <p className="mt-0.5 text-[11.5px] leading-[1.5]" style={{ color: "var(--muted)" }}>
                          {role.body}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
                <p
                  className="border-t px-4 py-3 text-[11px]"
                  style={{ borderColor: "var(--line)", color: "var(--muted)" }}
                >
                  Automation rules stamp dates, notify a tester or clear an end date - set per project.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Time tracking ────────────────────────────────────────────── */}
        <section
          id="time"
          className="scroll-mt-[88px] rounded-[16px] border shadow-sm"
          style={{
            borderColor: "var(--line)",
            backgroundColor: "color-mix(in srgb, var(--brand-primary) 4%, var(--surface))",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div className="grid items-center gap-10 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-2 lg:gap-12">
            <div>
              <p className="font-mono text-[11px]" style={{ color: "var(--accent-ink)" }}>
                Time
              </p>
              <h2 className="mt-2.5 text-[24px] font-semibold tracking-[-0.015em] sm:text-[30px]">
                Time is tracked, not guessed
              </h2>
              <p
                className="mt-3.5 max-w-[48ch] text-[14px] leading-[1.7]"
                style={{ color: "var(--text-secondary)" }}
              >
                Start the timer when work begins and stop it when the task moves on. Development and
                testing time roll up into live Development / Testing / Total columns on the board and
                the table, so estimate versus actual is a fact, not a memory.
              </p>

              <dl className="mt-6 grid max-w-[380px] grid-cols-3 gap-4">
                {[
                  { k: "Start / Stop", v: "per tracked stage" },
                  { k: "Auto-stop", v: "when the task moves" },
                  { k: "Live totals", v: "board and table" },
                ].map((item) => (
                  <div key={item.v}>
                    <dt className="text-[13px] font-medium">{item.k}</dt>
                    <dd className="mt-0.5 text-[11.5px]" style={{ color: "var(--muted)" }}>
                      {item.v}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div
              className="thl-card rounded-[12px] border p-5"
              style={{
                backgroundColor: "var(--surface)",
                boxShadow: "var(--shadow-sm)",
              }}
              aria-hidden="true"
            >
              <div className="flex items-center justify-between">
                <span className="text-[12.5px] font-medium">MAP-14 · Workload week split</span>
                <span
                  className="flex items-center gap-1.5 rounded px-1.5 py-0.5 font-mono text-[10px]"
                  style={{ backgroundColor: "var(--success-soft)", color: "var(--success)" }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--success)" }} />
                  In progress
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                {[
                  { label: "Development", time: "4:12", running: true, color: "var(--status-inprogress)", tracked: true },
                  { label: "Testing", time: "1:05", running: false, color: "var(--status-testing)", tracked: true },
                  { label: "Total", time: "5:17", running: false, color: "var(--muted)", tracked: false },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-[12px]" style={{ color: "var(--text-secondary)" }}>
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: row.color }} />
                      {row.label}
                    </span>
                    <span className="flex items-center gap-2.5">
                      <span className="font-mono text-[12px] tabular-nums" style={{ color: "var(--text)" }}>
                        {row.time}
                      </span>
                      {!row.tracked ? (
                        <span className="font-mono text-[10px]" style={{ color: "var(--muted)" }}>
                          dev + test
                        </span>
                      ) : row.running ? (
                        <span
                          className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px]"
                          style={{ borderColor: "var(--line-strong)", color: "var(--text-secondary)" }}
                        >
                          <IconPause className="h-3 w-3" /> Stop
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px]"
                          style={{ borderColor: "var(--line)", color: "var(--muted)" }}
                        >
                          <IconPlay className="h-3 w-3" /> Start
                        </span>
                      )}
                    </span>
                  </div>
                ))}
              </div>

              <p
                className="mt-4 border-t pt-3 text-[11px] leading-[1.5]"
                style={{ borderColor: "var(--line)", color: "var(--muted)" }}
              >
                Moving the task forward stops the running segment; the tracked time stays on the task.
              </p>
            </div>
          </div>
        </section>

        {/* ── Reports & exports ────────────────────────────────────────── */}
        <section id="reports" className="scroll-mt-[88px] rounded-[16px] border" style={{ borderColor: "var(--line)", backgroundColor: "var(--surface)", boxShadow: "var(--shadow-sm)" }}>
          <div className="px-4 py-10 sm:px-6 sm:py-12">
            <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-12">
              <div>
              <p className="font-mono text-[11px]" style={{ color: "var(--accent-ink)" }}>
                Reports
              </p>
              <h2 className="mt-2.5 text-[24px] font-semibold tracking-[-0.015em] sm:text-[30px]">
                Reports your week can survive
              </h2>
              <ul className="mt-5 space-y-2.5">
                {REPORTS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[13.5px]" style={{ color: "var(--text-secondary)" }}>
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: "var(--brand-primary)" }}
                    />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[12.5px] leading-[1.6]" style={{ color: "var(--muted)" }}>
                The whole dashboard exports to PDF and Excel. Import accepts your existing sheet: the
                serial and Est. Days are recalculated, and unknown names are reported per row instead
                of guessed.
              </p>
            </div>

            <div className="grid gap-x-4 gap-y-6 py-4 sm:grid-cols-2 sm:py-6">
              {[
                {
                  icon: IconChart,
                  title: "Dashboard KPIs",
                  body: "Total, completed, in progress, pending and overdue, with a completion bar.",
                  foot: "PDF · XLSX",
                },
                {
                  icon: IconClipboardCheck,
                  title: "QA queue",
                  body: "In testing per tester, grouped with counts, fed by the shared task store.",
                  foot: "Live",
                },
                {
                  icon: IconTrendUp,
                  title: "Estimate vs actual",
                  body: "Planned hours against the time the stage timer actually recorded.",
                  foot: "PDF",
                },
                {
                  icon: IconAuditLog,
                  title: "Audit log",
                  body: "Logins, failed logins, lockouts, permission changes and password resets.",
                  foot: "Admin",
                },
              ].map(({ icon: Icon, title, body, foot }) => (
                <div
                  key={title}
                  className="thl-card flex h-full flex-col rounded-[12px] p-5 transition-colors"
                >
                  <Icon className="h-4 w-4" style={{ color: "var(--brand-primary)" }} />
                  <h3 className="mt-3 text-[13px] font-medium">{title}</h3>
                  <p className="mt-1 text-[12px] leading-[1.55]" style={{ color: "var(--text-secondary)" }}>
                    {body}
                  </p>
                  <p className="mt-auto pt-4 font-mono text-[10px]" style={{ color: "var(--muted)" }}>
                    {foot}
                  </p>
                </div>
              ))}
            </div>
            </div>
          </div>
        </section>

        {/* ── Collaboration ────────────────────────────────────────────── */}
        <section
          id="collaboration"
          className="scroll-mt-[88px] rounded-[16px] border shadow-sm"
          style={{ borderColor: "var(--line)", backgroundColor: "var(--surface)", boxShadow: "var(--shadow-sm)" }}
        >
          <div className="px-4 py-10 sm:px-6 sm:py-12">
            <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
              <div>
                <p className="font-mono text-[11px]" style={{ color: "var(--accent-ink)" }}>
                  Collaboration
                </p>
                <h2 className="mt-2.5 text-[24px] font-semibold tracking-[-0.015em] sm:text-[30px]">
                  Notes, a bell and a live board
                </h2>
                <p
                  className="mt-3.5 max-w-[46ch] text-[14px] leading-[1.7]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Threaded comments, remarks and feedback sit on the task, each with a Solve action
                  that marks it done. The bell carries an unread count and deep links, and the board
                  refreshes over SSE with a 15-second polling fallback on a slow network.
                </p>
              </div>

              <div className="grid gap-x-4 gap-y-6 py-4 sm:grid-cols-2 sm:py-6">
                {[
                  {
                    icon: IconBell,
                    title: "Notifications",
                    body: "Unread counter, task deep links and mark-all-read.",
                  },
                  {
                    icon: IconClipboardCheck,
                    title: "Solve marker",
                    body: "Comments, remarks and feedback can be marked solved; editing brings the action back.",
                  },
                  {
                    icon: IconUsers,
                    title: "Assign and claim",
                    body: "Assignment needs the assign permission, checked on the server, not in the UI.",
                  },
                  {
                    icon: IconHistory,
                    title: "Activity history",
                    body: "Every task keeps who changed what, and when.",
                  },
                ].map(({ icon: Icon, title, body }) => (
                  <div key={title} className="thl-card rounded-[10px] p-3.5">
                    <div className="flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5" style={{ color: "var(--brand-primary)" }} />
                      <span className="text-[12.5px] font-medium">{title}</span>
                    </div>
                    <p className="mt-1 text-[11.5px] leading-[1.55]" style={{ color: "var(--muted)" }}>
                      {body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Platform ─────────────────────────────────────────────────── */}
        <section className="rounded-[16px] border px-4 py-6 shadow-sm sm:px-6 sm:py-7" style={{ borderColor: "var(--line)", backgroundColor: "var(--surface)", boxShadow: "var(--shadow-sm)" }}>
          <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {PLATFORM.map((item) => (
              <p
                key={item}
                className="flex items-start gap-2 border-t pt-2.5 text-[12.5px]"
                style={{ borderColor: "var(--line)", color: "var(--text-secondary)" }}
              >
                <span
                  className="mt-1.5 h-1 w-1 shrink-0 rounded-full"
                  style={{ backgroundColor: "var(--brand-primary)" }}
                />
                {item}
              </p>
            ))}
          </div>
        </section>

        {/* ── Self-hosted ──────────────────────────────────────────────── */}
        <section
          id="self-hosted"
          className="scroll-mt-[88px] rounded-[16px] border shadow-sm"
          style={{ borderColor: "var(--line)", backgroundColor: "var(--surface)", boxShadow: "var(--shadow-sm)" }}
        >
          <div className="grid items-center gap-10 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-2 lg:gap-12">
            <div>
              <p className="font-mono text-[11px]" style={{ color: "var(--accent-ink)" }}>
                Self-hosted
              </p>
              <h2 className="mt-2.5 text-[24px] font-semibold tracking-[-0.015em] sm:text-[30px]">
                Runs on your own infrastructure
              </h2>
              <p
                className="mt-3.5 max-w-[48ch] text-[14px] leading-[1.7]"
                style={{ color: "var(--text-secondary)" }}
              >
                No database server, no Docker, no cloud account. SQLite on a disk for a VPS, or Turso
                when you host it serverless - the same schema, the same migrations and the same tests.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11.5px]" style={{ color: "var(--muted)" }}>
                <span>Node 20.9+</span>
                <span>SQLite · libSQL</span>
                <span>MIT</span>
                <span>Zero services</span>
              </div>
            </div>

            <div
              className="thl-card overflow-hidden rounded-[12px] border"
              style={{ backgroundColor: "var(--canvas)" }}
            >
              <div
                className="flex items-center gap-1.5 border-b px-4 py-2.5"
                style={{ borderColor: "var(--line)" }}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--line-strong)" }} />
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--line-strong)" }} />
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--line-strong)" }} />
                <span className="ml-2 font-mono text-[10.5px]" style={{ color: "var(--muted)" }}>
                  taskhub
                </span>
              </div>
              <pre
                className="overflow-x-auto px-4 py-4 font-mono text-[12px] leading-[1.9]"
                style={{ color: "var(--text-secondary)" }}
              >
                <code>{`git clone https://github.com/mono-is-byte/TaskHub.git
npm install
npx prisma migrate dev
npm run seed -- --reset
npm run dev   # http://localhost:3000`}</code>
              </pre>
            </div>
          </div>
        </section>

        {/* ── Closing CTA ──────────────────────────────────────────────── */}
        <section>
          <div
            className="flex flex-wrap items-center justify-between gap-6 rounded-[14px] px-6 py-7 sm:px-8"
            style={{ backgroundColor: "var(--cta-bg)" }}
          >
            <div>
              <p className="text-[18px] font-semibold tracking-[-0.01em] sm:text-[22px]" style={{ color: "var(--cta-fg)" }}>
                Already have a workspace?
              </p>
              <p className="mt-1 text-[13px]" style={{ color: "var(--cta-fg)", opacity: 0.8 }}>
                Sign in and pick up where the board left off
              </p>
            </div>
            <Link
              href="/login"
              className="rounded-lg px-4 py-2.5 text-[13.5px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                backgroundColor: "var(--brand-accent)",
                color: "var(--text-on-accent)",
                outlineColor: "var(--cta-fg)",
              }}
            >
              Sign in
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t" style={{ borderColor: "var(--line)" }}>
        <div
          className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-3 px-6 py-6 text-[12px] sm:px-10"
          style={{ color: "var(--muted)" }}
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="tabular-nums">© {new Date().getFullYear()} TaskHub</span>
            <span aria-hidden="true" style={{ color: "var(--line-strong)" }}>/</span>
            <span className="font-mono text-[11px]">MIT</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/login" className="transition-colors hover:text-[var(--text-secondary)]">
              Sign in
            </Link>
            <a
              href="https://github.com/mono-is-byte/TaskHub"
              className="transition-colors hover:text-[var(--text-secondary)]"
              rel="noopener noreferrer"
              target="_blank"
            >
              Source on GitHub
            </a>
          </div>
        </div>
      </footer>

      {/* Highlights the nav link for the section in view (and the one clicked). */}
      <Script id="thl-nav-spy" strategy="afterInteractive">
        {`(function () {
  function init() {
  var links = document.querySelectorAll(".thl-nav-link");
  if (!links.length) return;
  function setActive(id) {
    links.forEach(function (a) {
      a.classList.toggle("thl-nav-active", a.getAttribute("href") === "#" + id);
    });
  }
  links.forEach(function (a) {
    a.addEventListener("click", function () {
      setActive(a.getAttribute("href").slice(1));
    });
  });
  if (location.hash) setActive(location.hash.slice(1));
  var sections = ["views", "workflow", "time", "reports", "collaboration", "self-hosted"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var lockUntil = 0;
  function update() {
    if (Date.now() < lockUntil) return;
    var probe = window.scrollY + 160;
    var current = "";
    sections.forEach(function (section) {
      var top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= probe) current = section.id;
    });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) {
      current = sections[sections.length - 1].id;
    }
    links.forEach(function (a) {
      a.classList.toggle("thl-nav-active", current !== "" && a.getAttribute("href") === "#" + current);
    });
  }
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  links.forEach(function (a) {
    a.addEventListener("click", function () {
      lockUntil = Date.now() + 900;
      setTimeout(update, 950);
    });
  });
  update();
  }
  if (document.readyState === "complete") init();
  else window.addEventListener("load", init, { once: true });
})();`}
      </Script>
    </div>
  );
}
