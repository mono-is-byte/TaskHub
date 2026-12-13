import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  IconAuditLog,
  IconCalendar,
  IconChart,
  IconCheckCircle,
  IconClock,
  IconKey,
  IconListChecks,
  IconUsers,
} from "@/components/icons";

/**
 * Public landing page (see `src/proxy.ts`): signed-out visitors get this at `/`,
 * signed-in users still get the dashboard. It is fully static and reads no
 * cookies, so it is prerendered and cheap for crawlers to fetch.
 */

const TITLE = "TaskHub — Team Task Tracker with Kanban, Timeline & Workload";
const DESCRIPTION =
  "TaskHub is a self-hosted team task tracker. Plan work on a Kanban board, an editable table or a timeline, see holidays on the calendar, spread estimated hours across real working days, and control who can assign, edit or move each task.";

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

const FEATURES = [
  {
    icon: IconListChecks,
    title: "Kanban board & editable table",
    body: "Drag work between statuses, or edit dates, estimates and assignees inline in one fast table.",
  },
  {
    icon: IconClock,
    title: "Timeline you can read",
    body: "Every task on a single date axis, so overlaps and gaps are obvious before a deadline slips.",
  },
  {
    icon: IconCalendar,
    title: "Calendar with working days",
    body: "Weekly days off, holidays and one-off exceptions drive the real calendar — not a fixed Mon–Fri guess.",
  },
  {
    icon: IconChart,
    title: "Workload that adds up",
    body: "Planned hours are split across each task's own dates and working days, per person and per week, with overload called out.",
  },
  {
    icon: IconUsers,
    title: "Roles per project",
    body: "Members, managers and viewers per workspace, with field-level visibility for sensitive columns.",
  },
  {
    icon: IconAuditLog,
    title: "Audit trail & reports",
    body: "Who changed what, when — plus due, overdue and completion reporting across all your workspaces.",
  },
] as const;

export default function WelcomePage() {
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "TaskHub",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: DESCRIPTION,
    offers: { "@type": "Offer", price: "0", priceCurrency: "BDT" },
    featureList: FEATURES.map((f) => f.title),
  };

  return (
    <div className="min-h-dvh" style={{ backgroundColor: "var(--canvas)", color: "var(--text)" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
      />

      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <Image src="/icon-192.png" alt="" width={32} height={32} className="rounded-lg" priority />
          <span className="text-[16px] font-bold tracking-tight">TaskHub</span>
        </div>
        <Link
          href="/login"
          className="rounded-lg px-4 py-2 text-[13px] font-semibold"
          style={{ backgroundColor: "var(--accent)", color: "var(--text-on-primary)" }}
        >
          Sign in
        </Link>
      </header>

      <main>
        <section className="mx-auto w-full max-w-5xl px-5 pb-14 pt-6 sm:px-8 sm:pb-20 sm:pt-12">
          <p
            className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em]"
            style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-strong)" }}
          >
            <IconCheckCircle className="h-3.5 w-3.5" />
            Self-hosted · private by default
          </p>

          <h1 className="mt-5 max-w-3xl text-[30px] font-bold leading-[1.15] tracking-tight sm:text-[46px] sm:leading-[1.08]">
            Every task, deadline and planned hour in one honest view.
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-[1.6] sm:text-[17px]" style={{ color: "var(--text-secondary)" }}>
            TaskHub is a team task tracker for people who plan by <strong>dates</strong> and{" "}
            <strong>hours</strong>, not by optimistic lists. Board, table, timeline, calendar,
            workload and reports all read the same data — so the number you see on Monday is the
            number your team is actually working with.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-5 py-2.5 text-[14px] font-semibold"
              style={{ backgroundColor: "var(--accent)", color: "var(--text-on-primary)" }}
            >
              Sign in to your workspace
            </Link>
            <span className="text-[12.5px]" style={{ color: "var(--muted)" }}>
              Access is invite-only — ask a workspace owner for an account.
            </span>
          </div>
        </section>

        <section className="border-y" style={{ borderColor: "var(--line)", backgroundColor: "var(--surface)" }}>
          <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
            <h2 className="text-[19px] font-bold tracking-tight sm:text-[22px]">What is inside</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, body }) => (
                <article
                  key={title}
                  className="rounded-xl border p-4"
                  style={{ borderColor: "var(--line)", backgroundColor: "var(--surface-strong)" }}
                >
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-lg"
                    style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-strong)" }}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <h3 className="mt-3 text-[14px] font-semibold leading-snug">{title}</h3>
                  <p className="mt-1.5 text-[13px] leading-[1.55]" style={{ color: "var(--text-secondary)" }}>
                    {body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
          <div
            className="rounded-2xl border p-5 sm:p-7"
            style={{ borderColor: "var(--line)", backgroundColor: "var(--surface)" }}
          >
            <h2 className="text-[18px] font-semibold tracking-tight sm:text-[20px]">
              বাংলা ভাষায় কাজ করে
            </h2>
            <p className="mt-2 text-[14px] leading-[1.7]" style={{ color: "var(--text-secondary)" }}>
              TaskHub-এ কাজের তারিখ ও সময় দিলেই সাপ্তাহিক কাজের চাপ (workload) নিজে হিসাব হয়ে যায় —
              ছুটির দিন, সরকারি ছুটি আর সপ্তাহের কর্মদিবস মিলিয়ে। বোর্ড, টেবিল, টাইমলাইন ও রিপোর্ট
              সব জায়গায় একই তথ্য দেখা যায়, তাই টিমের সঙ্গে হিসাব মেলাতে ভুল হয় না।
            </p>
            <ul className="mt-4 grid gap-2 text-[13px] sm:grid-cols-2" style={{ color: "var(--text-secondary)" }}>
              <li className="flex items-start gap-2">
                <IconKey className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                প্রজেক্টভিত্তিক ভূমিকা ও অনুমতি
              </li>
              <li className="flex items-start gap-2">
                <IconCalendar className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                ছুটি ও কর্মদিবস মেনে ক্যালেন্ডার
              </li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="border-t" style={{ borderColor: "var(--line)" }}>
        <div
          className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-[12px] sm:px-8"
          style={{ color: "var(--muted)" }}
        >
          <span>© {new Date().getFullYear()} TaskHub</span>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:underline">
              Sign in
            </Link>
            <a
              href="https://github.com/mono-is-byte/TaskHub"
              className="hover:underline"
              rel="noopener noreferrer"
              target="_blank"
            >
              Source on GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
