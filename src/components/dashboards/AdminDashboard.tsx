"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Gauge,
  Info,
  LayoutDashboard,
  ScrollText,
  ShieldAlert,
  Stethoscope,
  UserCog,
  Users,
  XCircle,
} from "lucide-react";
import { DashboardShell, type NavItem } from "@/components/DashboardShell";
import { usePlatform } from "@/context/PlatformContext";
import { cn } from "@/lib/utils";
import type { AuditLogEntry, LesionClassCode, PlatformUser, UserRole } from "@/types/lesion";
import { ColumnChart, Initials, Panel, Pill, Segmented, StatStrip, btn, focusRing, monthLabel, useVocab, type Tone } from "./kit";

const ADMIN = "Sarah Jenkins";

/** Sample usage figures for the chart (not live data). */
const MONTHLY_USAGE = [
  { month: 5, value: 420 },
  { month: 6, value: 780 },
  { month: 7, value: 610 },
  { month: 8, value: 1080 },
  { month: 9, value: 740 },
  { month: 10, value: 890 },
];
const WEEKLY_USAGE = [
  { en: "Mon", bn: "সোম", value: 48 },
  { en: "Tue", bn: "মঙ্গল", value: 72 },
  { en: "Wed", bn: "বুধ", value: 64 },
  { en: "Thu", bn: "বৃহঃ", value: 99 },
  { en: "Fri", bn: "শুক্র", value: 86 },
  { en: "Sat", bn: "শনি", value: 54 },
  { en: "Sun", bn: "রবি", value: 41 },
];

const SEVERITY: Record<AuditLogEntry["severity"], { tone: Tone; en: string; bn: string; Icon: typeof Info }> = {
  critical: { tone: "red", en: "Critical", bn: "জরুরি", Icon: ShieldAlert },
  warning: { tone: "amber", en: "Warning", bn: "সতর্কতা", Icon: AlertTriangle },
  info: { tone: "slate", en: "Info", bn: "তথ্য", Icon: Info },
};

const ROLE_TEXT: Record<UserRole | "system", { en: string; bn: string }> = {
  user: { en: "Patient", bn: "রোগী" },
  doctor: { en: "Doctor", bn: "ডাক্তার" },
  admin: { en: "Admin", bn: "অ্যাডমিন" },
  system: { en: "AI system", bn: "AI সিস্টেম" },
};

const ACCOUNT_STATUS: Record<PlatformUser["status"], { tone: Tone; en: string; bn: string }> = {
  active: { tone: "green", en: "Active", bn: "সক্রিয়" },
  pending_verification: { tone: "amber", en: "Needs verification", bn: "যাচাই বাকি" },
  suspended: { tone: "red", en: "Suspended", bn: "স্থগিত" },
};

type Tab = "overview" | "users" | "model" | "audit";

export function AdminDashboard() {
  const { cases, users, modelMetrics, auditLogs, updateUserStatus, updateModelPolicy } = usePlatform();
  const v = useVocab();
  const { tx, bn } = v;

  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [range, setRange] = useState<"monthly" | "weekly">("monthly");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [severityFilter, setSeverityFilter] = useState<AuditLogEntry["severity"] | "all">("all");
  const [thresholdDraft, setThresholdDraft] = useState(modelMetrics.highRiskThreshold);
  const [autoEscalateDraft, setAutoEscalateDraft] = useState(modelMetrics.autoEscalateMelanoma);
  const [policySaved, setPolicySaved] = useState(false);

  const doctors = users.filter((u) => u.role === "doctor");
  const pendingDoctors = doctors.filter((u) => u.status === "pending_verification");
  const activeDoctors = doctors.filter((u) => u.status === "active");
  const waitingCases = cases.filter((c) => c.status === "awaiting_review").sort((a, b) => a.uploadedAt.localeCompare(b.uploadedAt));
  const criticalWaiting = waitingCases.filter((c) => c.riskLevel === "critical");
  const totalAnalyses = 1433 + cases.length;

  const filteredUsers = roleFilter === "all" ? users : users.filter((u) => u.role === roleFilter);
  const filteredLogs = severityFilter === "all" ? auditLogs : auditLogs.filter((l) => l.severity === severityFilter);

  const classCounts = useMemo(() => {
    const counts = new Map<LesionClassCode, number>();
    cases.filter((c) => !c.notAnalysed).forEach((c) => counts.set(c.primaryClass, (counts.get(c.primaryClass) ?? 0) + 1));
    return [...counts.entries()].map(([code, count]) => ({ code, count })).sort((a, b) => b.count - a.count);
  }, [cases]);
  const maxClass = Math.max(1, ...classCounts.map((c) => c.count));

  /** How many current cases the draft policy would move to the top of the queue. */
  const melProb = (c: (typeof cases)[number]) => c.differentials.find((d) => d.code === "mel")?.probability ?? 0;
  const escalatedNow = cases.filter((c) => melProb(c) >= modelMetrics.highRiskThreshold).length;
  const escalatedDraft = autoEscalateDraft ? cases.filter((c) => melProb(c) >= thresholdDraft).length : 0;
  const policyDirty = thresholdDraft !== modelMetrics.highRiskThreshold || autoEscalateDraft !== modelMetrics.autoEscalateMelanoma;

  const chartData =
    range === "monthly"
      ? MONTHLY_USAGE.map((d) => ({ label: monthLabel(d.month, bn), value: d.value }))
      : WEEKLY_USAGE.map((d) => ({ label: bn ? d.bn : d.en, value: d.value }));

  const navItems: NavItem[] = [
    { id: "overview", label: tx("Overview", "সারসংক্ষেপ"), icon: <LayoutDashboard /> },
    {
      id: "users",
      label: tx("People & access", "ব্যবহারকারী ও অ্যাক্সেস"),
      icon: <Users />,
      badge: pendingDoctors.length ? v.d(pendingDoctors.length) : undefined,
      badgeTone: "alert",
    },
    { id: "model", label: tx("AI model & policy", "AI মডেল ও নীতি"), icon: <Cpu /> },
    { id: "audit", label: tx("Activity log", "কার্যকলাপ লগ"), icon: <ScrollText /> },
  ];

  const go = (tab: Tab, role?: UserRole | "all") => {
    if (role) setRoleFilter(role);
    setActiveTab(tab);
    window.scrollTo({ top: 0 });
  };

  const handleSavePolicy = (e: React.FormEvent) => {
    e.preventDefault();
    updateModelPolicy({ highRiskThreshold: thresholdDraft, autoEscalateMelanoma: autoEscalateDraft });
    setPolicySaved(true);
    setTimeout(() => setPolicySaved(false), 3000);
  };

  /* ---------------- shared pieces ---------------- */

  const severityPill = (s: AuditLogEntry["severity"]) => <Pill tone={SEVERITY[s].tone}>{bn ? SEVERITY[s].bn : SEVERITY[s].en}</Pill>;

  const activityList = (logs: AuditLogEntry[]) => (
    <ol className="space-y-0">
      {logs.map((log, i) => {
        const sev = SEVERITY[log.severity];
        return (
          <li key={log.id} className="relative flex gap-3.5 pb-5 last:pb-0">
            {i < logs.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[15px] top-9 w-px bg-[var(--line)]" />}
            <span
              aria-hidden="true"
              className={cn(
                "relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                log.severity === "info"
                  ? "bg-[var(--surface-subtle)] text-[var(--muted)]"
                  : sev.tone === "red"
                    ? "bg-[#dc2626]/10 text-[#dc2626] dark:text-[#f87171]"
                    : "bg-[#d97706]/10 text-[#d97706] dark:text-[#fbbf24]",
              )}
            >
              {log.actorRole === "system" ? (
                <Cpu className="h-4 w-4" />
              ) : log.actorRole === "doctor" ? (
                <Stethoscope className="h-4 w-4" />
              ) : (
                <UserCog className="h-4 w-4" />
              )}
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm leading-snug text-[var(--ink)]">{log.action}</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-[var(--muted)]">
                <span className="font-medium text-[var(--ink-2)]">{log.actor}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{log.target}</span>
                <span aria-hidden="true">·</span>
                <time className="tabular-nums">{v.dateTime(log.timestamp)}</time>
              </p>
            </div>
            {log.severity !== "info" && <span className="hidden sm:block">{severityPill(log.severity)}</span>}
          </li>
        );
      })}
    </ol>
  );

  const verifyActions = (u: PlatformUser) => (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={() => updateUserStatus(u.id, "active")}
        className={cn(btn.small, "bg-[var(--primary-solid)] text-white hover:bg-[var(--primary-hover)]")}
      >
        <BadgeCheck aria-hidden="true" className="h-4 w-4" />
        {tx("Approve", "অনুমোদন")}
      </button>
      <button
        type="button"
        onClick={() => updateUserStatus(u.id, "suspended")}
        className={cn(btn.small, "border border-[var(--line-strong)] text-[var(--ink-2)] hover:bg-[var(--surface-subtle)]")}
      >
        {tx("Decline", "বাতিল")}
      </button>
    </div>
  );

  /* ---------------- overview ---------------- */

  const attentionItems = [
    ...pendingDoctors.map((u) => (
      <li key={u.id} className="space-y-3 py-4 first:pt-0 last:pb-0">
        <div className="flex items-start gap-3">
          <Initials name={u.name} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--ink)]">
              {tx(`${u.name} wants to review cases`, `${u.name} কেস রিভিউ করতে চান`)}
            </p>
            <p className="mt-0.5 text-[13px] text-[var(--muted)]">
              {u.specialty} · <span className="font-mono">{u.licenseNumber}</span> ·{" "}
              {tx(`applied ${v.date(u.joinedAt)}`, `আবেদন ${v.date(u.joinedAt)}`)}
            </p>
          </div>
        </div>
        <div className="pl-12">{verifyActions(u)}</div>
      </li>
    )),
    ...criticalWaiting.map((c) => (
      <li key={c.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#dc2626]/10 text-[#dc2626] dark:text-[#f87171]"
        >
          <ShieldAlert className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--ink)]">
            {tx(`Critical case waiting ${v.waited(c.uploadedAt)}`, `জরুরি কেস ${v.waited(c.uploadedAt)} ধরে অপেক্ষায়`)}
          </p>
          <p className="mt-0.5 text-[13px] text-[var(--muted)]">
            <span className="font-mono">{c.id}</span> · {tx("assigned to", "দায়িত্বে")} {c.assignedDoctorName.replace(", MD", "")}
          </p>
        </div>
      </li>
    )),
  ];

  const overview = (
    <div className="space-y-6">
      <StatStrip
        stats={[
          {
            label: tx("AI analyses", "AI বিশ্লেষণ"),
            value: v.n(totalAnalyses),
            icon: <Activity />,
            hint: tx(`${cases.length} in this demo session`, `এই ডেমোতে ${v.d(cases.length)}টি`),
          },
          {
            label: tx("Waiting for a doctor", "ডাক্তারের অপেক্ষায়"),
            value: v.d(waitingCases.length),
            icon: <Stethoscope />,
            tone: criticalWaiting.length ? "red" : undefined,
            hint: waitingCases[0]
              ? tx(
                  `Oldest ${v.waited(waitingCases[0].uploadedAt)} · ${criticalWaiting.length} critical`,
                  `পুরোনোটি ${v.waited(waitingCases[0].uploadedAt)} · ${v.d(criticalWaiting.length)}টি জরুরি`,
                )
              : tx("Queue is clear", "কিউ খালি"),
          },
          {
            label: tx("Dermatologists", "চর্মরোগ বিশেষজ্ঞ"),
            value: `${v.d(activeDoctors.length)}/${v.d(doctors.length)}`,
            icon: <BadgeCheck />,
            hint: pendingDoctors.length
              ? tx(`${pendingDoctors.length} waiting for verification`, `${v.d(pendingDoctors.length)} জন যাচাইয়ের অপেক্ষায়`)
              : tx("All verified", "সবাই যাচাইকৃত"),
          },
          {
            label: tx("Model sensitivity", "মডেলের সংবেদনশীলতা"),
            value: `${v.n(modelMetrics.sensitivity, 1)}%`,
            icon: <Gauge />,
            hint: tx(`Specificity ${modelMetrics.specificity}%`, `নির্দিষ্টতা ${v.n(modelMetrics.specificity, 1)}%`),
          },
        ]}
      />

      <div className="grid items-start gap-6 xl:grid-cols-12">
        <Panel
          className="xl:col-span-7"
          title={tx("Scans", "স্ক্যান")}
          description={
            range === "monthly"
              ? tx("Per month, Jun to Nov 2026 · sample figures", "প্রতি মাসে, জুন থেকে নভেম্বর ২০২৬ · নমুনা সংখ্যা")
              : tx("Per day, last 7 days · sample figures", "প্রতিদিন, গত ৭ দিন · নমুনা সংখ্যা")
          }
          action={
            <Segmented
              label={tx("Time range", "সময়সীমা")}
              value={range}
              onChange={setRange}
              options={[
                { value: "monthly", label: tx("6 months", "৬ মাস") },
                { value: "weekly", label: tx("7 days", "৭ দিন") },
              ]}
            />
          }
        >
          <ColumnChart data={chartData} label={tx("Scans over time", "সময় অনুযায়ী স্ক্যান")} format={(n) => v.n(n)} height={220} />
        </Panel>

        <Panel
          className="xl:col-span-5"
          title={tx("Needs your attention", "যেগুলোতে নজর দরকার")}
          description={
            attentionItems.length
              ? tx(`${attentionItems.length} items`, `${v.d(attentionItems.length)}টি বিষয়`)
              : tx("Nothing right now", "এখন কিছু নেই")
          }
        >
          {attentionItems.length ? (
            <ul className="divide-y divide-[var(--line)]">{attentionItems}</ul>
          ) : (
            <p className="flex items-center gap-2.5 rounded-xl bg-[var(--surface-subtle)] p-4 text-sm text-[var(--ink-2)]">
              <CheckCircle2 aria-hidden="true" className="h-5 w-5 text-[#16a34a]" />
              {tx("All doctors verified and no critical case is waiting.", "সব ডাক্তার যাচাইকৃত, কোনো জরুরি কেস অপেক্ষায় নেই।")}
            </p>
          )}
        </Panel>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-12">
        <Panel
          className="xl:col-span-7"
          title={tx("Recent activity", "সাম্প্রতিক কার্যকলাপ")}
          description={tx("What the AI, doctors and admins did last", "AI, ডাক্তার ও অ্যাডমিন সবশেষে যা করেছেন")}
          action={
            <button type="button" onClick={() => go("audit")} className={btn.ghost}>
              {tx("Full log", "পুরো লগ")}
              <ChevronRight aria-hidden="true" className="h-4 w-4" />
            </button>
          }
        >
          {activityList(auditLogs.slice(0, 5))}
        </Panel>

        <Panel
          className="xl:col-span-5"
          title={tx("What the AI is finding", "AI কী পাচ্ছে")}
          description={tx(`Top match across ${cases.length} cases`, `${v.d(cases.length)}টি কেসে AI-এর প্রথম মিল`)}
        >
          <ul className="space-y-3">
            {classCounts.map((c) => (
              <li key={c.code} className="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-3 text-[13px]">
                <span className="truncate text-[var(--ink-2)]">{v.cls(c.code)}</span>
                <span className="h-2 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                  <span className="block h-full rounded-full bg-[var(--primary)]" style={{ width: `${(c.count / maxClass) * 100}%` }} />
                </span>
                <span className="w-6 text-right font-semibold tabular-nums text-[var(--ink)]">{v.d(c.count)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
            <p className="text-[13px] text-[var(--ink-2)]">
              {modelMetrics.autoEscalateMelanoma
                ? tx(
                    `Melanoma above ${modelMetrics.highRiskThreshold}% goes to the top of the queue`,
                    `${v.d(modelMetrics.highRiskThreshold)}%-এর বেশি মেলানোমা কিউয়ের শীর্ষে যায়`,
                  )
                : tx("Melanoma auto-escalation is off", "মেলানোমা স্বয়ংক্রিয় অগ্রাধিকার বন্ধ")}
            </p>
            <button type="button" onClick={() => go("model")} className={btn.ghost}>
              {tx("Policy", "নীতি")}
              <ChevronRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </Panel>
      </div>
    </div>
  );

  /* ---------------- users ---------------- */

  const roleCount = (r: UserRole) => users.filter((u) => u.role === r).length;

  const usersView = (
    <div className="space-y-6">
      {pendingDoctors.length > 0 && (
        <Panel
          title={tx("Verification requests", "যাচাইয়ের অনুরোধ")}
          description={tx(
            "Check the medical license before a doctor can see patient photos",
            "রোগীর ছবি দেখার আগে ডাক্তারের লাইসেন্স যাচাই করুন",
          )}
        >
          <ul className="grid gap-4 lg:grid-cols-2">
            {pendingDoctors.map((u) => (
              <li
                key={u.id}
                className="flex flex-col gap-4 rounded-xl border border-[var(--line)] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <Initials name={u.name} />
                  <dl className="min-w-0 text-[13px]">
                    <dt className="sr-only">{tx("Name", "নাম")}</dt>
                    <dd className="text-sm font-semibold text-[var(--ink)]">{u.name}</dd>
                    <dt className="sr-only">{tx("Specialty", "বিশেষত্ব")}</dt>
                    <dd className="text-[var(--ink-2)]">{u.specialty}</dd>
                    <dt className="sr-only">{tx("License", "লাইসেন্স")}</dt>
                    <dd className="text-[var(--muted)]">
                      <span className="font-mono">{u.licenseNumber}</span> · {u.email}
                    </dd>
                    {u.licenseImage && (
                      <dd className="mt-2">
                        <details>
                          <summary className="cursor-pointer font-semibold text-[var(--primary)]">{tx("View licence", "লাইসেন্স দেখুন")}</summary>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={u.licenseImage} alt={tx(`Licence sent by ${u.name}`, `${u.name}-এর পাঠানো লাইসেন্স`)} className="mt-2 max-h-80 rounded-lg" />
                        </details>
                      </dd>
                    )}
                  </dl>
                </div>
                {verifyActions(u)}
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Panel
        title={tx("Everyone on the platform", "প্ল্যাটফর্মের সবাই")}
        description={tx(`${users.length} accounts`, `${v.d(users.length)}টি অ্যাকাউন্ট`)}
        action={
          <Segmented
            label={tx("Filter by role", "ভূমিকা অনুযায়ী")}
            value={roleFilter}
            onChange={setRoleFilter}
            options={[
              {
                value: "all",
                label: (
                  <>
                    {tx("All", "সব")} <span className="tabular-nums text-[var(--muted)]">{v.d(users.length)}</span>
                  </>
                ),
              },
              {
                value: "user",
                label: (
                  <>
                    {tx("Patients", "রোগী")} <span className="tabular-nums text-[var(--muted)]">{v.d(roleCount("user"))}</span>
                  </>
                ),
              },
              {
                value: "doctor",
                label: (
                  <>
                    {tx("Doctors", "ডাক্তার")} <span className="tabular-nums text-[var(--muted)]">{v.d(roleCount("doctor"))}</span>
                  </>
                ),
              },
              {
                value: "admin",
                label: (
                  <>
                    {tx("Admins", "অ্যাডমিন")} <span className="tabular-nums text-[var(--muted)]">{v.d(roleCount("admin"))}</span>
                  </>
                ),
              },
            ]}
          />
        }
        bodyClassName="px-0 pb-2 sm:px-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-y border-[var(--line)] bg-[var(--surface-subtle)] text-xs text-[var(--muted)]">
                <th scope="col" className="px-6 py-2.5 font-medium">
                  {tx("Account", "অ্যাকাউন্ট")}
                </th>
                <th scope="col" className="px-3 py-2.5 font-medium">
                  {tx("Role", "ভূমিকা")}
                </th>
                <th scope="col" className="px-3 py-2.5 font-medium">
                  {tx("Details", "বিস্তারিত")}
                </th>
                <th scope="col" className="px-3 py-2.5 font-medium">
                  {tx("Status", "অবস্থা")}
                </th>
                <th scope="col" className="px-6 py-2.5 text-right font-medium">
                  <span className="sr-only">{tx("Actions", "কাজ")}</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {filteredUsers.map((u) => {
                const st = ACCOUNT_STATUS[u.status];
                return (
                  <tr key={u.id} className="transition-colors duration-150 hover:bg-[var(--surface-subtle)]">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <Initials name={u.name} className="h-8 w-8" />
                        <div className="min-w-0">
                          <p className="font-semibold text-[var(--ink)]">{u.name}</p>
                          <p className="truncate text-xs text-[var(--muted)]">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[var(--ink-2)]">{bn ? ROLE_TEXT[u.role].bn : ROLE_TEXT[u.role].en}</td>
                    <td className="px-3 py-3 text-[13px] text-[var(--ink-2)]">
                      {u.role === "doctor" ? (
                        <>
                          {u.specialty} · <span className="font-mono text-[var(--muted)]">{u.licenseNumber}</span>
                        </>
                      ) : u.role === "user" ? (
                        tx(
                          `${u.casesCount} scans · joined ${v.date(u.joinedAt)}`,
                          `${v.d(u.casesCount)}টি স্ক্যান · যোগ ${v.date(u.joinedAt)}`,
                        )
                      ) : (
                        tx(`Joined ${v.date(u.joinedAt, true)}`, `যোগ ${v.date(u.joinedAt, true)}`)
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <Pill tone={st.tone}>{bn ? st.bn : st.en}</Pill>
                    </td>
                    <td className="px-6 py-3 text-right">
                      {u.status === "pending_verification" && (
                        <button
                          type="button"
                          onClick={() => updateUserStatus(u.id, "active")}
                          className={cn(btn.small, "text-[var(--primary)] hover:bg-[var(--primary-tint)]")}
                        >
                          {tx("Approve", "অনুমোদন")}
                        </button>
                      )}
                      {u.status === "active" && u.role !== "admin" && (
                        <button
                          type="button"
                          onClick={() => updateUserStatus(u.id, "suspended")}
                          className={cn(btn.small, "text-[var(--ink-2)] hover:bg-[var(--surface-subtle)] hover:text-[#b91c1c]")}
                        >
                          {tx("Suspend", "স্থগিত")}
                        </button>
                      )}
                      {u.status === "suspended" && (
                        <button
                          type="button"
                          onClick={() => updateUserStatus(u.id, "active")}
                          className={cn(btn.small, "text-[var(--primary)] hover:bg-[var(--primary-tint)]")}
                        >
                          {tx("Reactivate", "আবার চালু")}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );

  /* ---------------- model ---------------- */

  const metrics = [
    {
      label: tx("Sensitivity", "সংবেদনশীলতা"),
      value: `${v.n(modelMetrics.sensitivity, 1)}%`,
      plain: tx(
        `Of 100 real skin cancers, it flags about ${Math.round(modelMetrics.sensitivity)}.`,
        `১০০টি আসল ত্বকের ক্যান্সারের মধ্যে প্রায় ${v.d(Math.round(modelMetrics.sensitivity))}টি ধরে।`,
      ),
    },
    {
      label: tx("Specificity", "নির্দিষ্টতা"),
      value: `${v.n(modelMetrics.specificity, 1)}%`,
      plain: tx(
        `Of 100 harmless spots, it correctly clears about ${Math.round(modelMetrics.specificity)}.`,
        `১০০টি নিরীহ দাগের মধ্যে প্রায় ${v.d(Math.round(modelMetrics.specificity))}টি ঠিকভাবে বাদ দেয়।`,
      ),
    },
    {
      label: "AUC-ROC",
      value: v.n(modelMetrics.aucRoc, 3),
      plain: tx(
        "How well it separates risky from harmless overall (1.0 is perfect).",
        "ঝুঁকিপূর্ণ ও নিরীহ দাগ সামগ্রিকভাবে কতটা আলাদা করে (১.০ নিখুঁত)।",
      ),
    },
    {
      label: tx("Speed", "গতি"),
      value: `${v.n(modelMetrics.avgInferenceMs)} ${tx("ms", "মি.সে.")}`,
      plain: tx("Average time to read one photo.", "একটি ছবি পড়তে গড় সময়।"),
    },
  ];

  const modelView = (
    <div className="grid items-start gap-6 xl:grid-cols-12">
      <Panel className="xl:col-span-7" title={tx("Model in use", "ব্যবহৃত মডেল")} description={modelMetrics.version}>
        <dl className="grid gap-px overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2">
          {metrics.map((m) => (
            <div key={m.label} className="bg-[var(--surface)] p-4">
              <dt className="text-[13px] font-medium text-[var(--muted)]">{m.label}</dt>
              <dd className="mt-1 text-2xl font-semibold tracking-[-0.02em] tabular-nums text-[var(--ink)]">{m.value}</dd>
              <dd className="mt-1 text-[13px] leading-relaxed text-[var(--ink-2)]">{m.plain}</dd>
            </div>
          ))}
        </dl>
        <dl className="mt-5 grid gap-3 text-[13px] sm:grid-cols-[8rem_1fr]">
          <dt className="text-[var(--muted)]">{tx("Architecture", "গঠন")}</dt>
          <dd className="text-[var(--ink)]">{modelMetrics.architecture}</dd>
          <dt className="text-[var(--muted)]">{tx("Trained on", "প্রশিক্ষণ ডেটা")}</dt>
          <dd className="text-[var(--ink)]">{modelMetrics.dataset}</dd>
        </dl>
      </Panel>

      <form onSubmit={handleSavePolicy} className="xl:col-span-5">
        <Panel
          title={tx("Escalation policy", "অগ্রাধিকার নীতি")}
          description={tx("Decides which scans jump to the top of the doctors' queue", "কোন স্ক্যান ডাক্তারের কিউয়ের শীর্ষে যাবে তা ঠিক করে")}
        >
          <div className="space-y-6">
            <label className="flex cursor-pointer items-start justify-between gap-4">
              <span>
                <span className="block text-sm font-semibold text-[var(--ink)]">
                  {tx("Auto-escalate suspected melanoma", "সন্দেহজনক মেলানোমা স্বয়ংক্রিয়ভাবে আগে আনুন")}
                </span>
                <span className="mt-0.5 block text-[13px] text-[var(--muted)]">
                  {tx(
                    "Recommended. Turning it off relies on doctors' own sorting.",
                    "সুপারিশকৃত। বন্ধ করলে ডাক্তারদের নিজস্ব সাজানোর ওপর নির্ভর করবে।",
                  )}
                </span>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={autoEscalateDraft}
                onChange={(e) => setAutoEscalateDraft(e.target.checked)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--primary)]",
                  autoEscalateDraft ? "bg-[var(--primary-solid)]" : "bg-[var(--line-strong)]",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgba(15,40,80,0.3)] transition-[left] duration-200",
                    autoEscalateDraft ? "left-[22px]" : "left-0.5",
                  )}
                />
              </span>
            </label>

            <div className={cn("space-y-2.5 transition-opacity duration-200", !autoEscalateDraft && "opacity-50")}>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="threshold-slider" className="text-sm font-semibold text-[var(--ink)]">
                  {tx("Melanoma likelihood threshold", "মেলানোমা সম্ভাবনার সীমা")}
                </label>
                <span className="text-lg font-semibold tabular-nums text-[var(--primary)]">{v.d(thresholdDraft)}%</span>
              </div>
              <input
                id="threshold-slider"
                type="range"
                min={15}
                max={75}
                step={1}
                disabled={!autoEscalateDraft}
                value={thresholdDraft}
                onChange={(e) => setThresholdDraft(Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
              <div className="flex justify-between text-xs text-[var(--muted)]">
                <span>{tx("15% · catch more, more false alarms", "১৫% · বেশি ধরে, বেশি ভুল সতর্কতা")}</span>
                <span>{tx("75% · fewer alerts", "৭৫% · কম সতর্কতা")}</span>
              </div>
            </div>

            <p className="rounded-xl bg-[var(--surface-subtle)] p-3.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
              {tx(
                `With this setting, ${escalatedDraft} of the ${cases.length} current cases would be escalated (now ${modelMetrics.autoEscalateMelanoma ? escalatedNow : 0}).`,
                `এই সেটিংয়ে বর্তমান ${v.d(cases.length)}টি কেসের ${v.d(escalatedDraft)}টি আগে আসবে (এখন ${v.d(modelMetrics.autoEscalateMelanoma ? escalatedNow : 0)}টি)।`,
              )}
            </p>

            <div className="flex items-center justify-between gap-3">
              {policySaved ? (
                <p role="status" className="flex items-center gap-1.5 text-sm font-medium text-[#15803d] dark:text-[#86efac]">
                  <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                  {tx("Saved and logged", "সংরক্ষিত ও লগ করা হয়েছে")}
                </p>
              ) : (
                <span className="text-xs text-[var(--muted)]">{policyDirty ? tx("Unsaved changes", "সংরক্ষণ করা হয়নি") : ""}</span>
              )}
              <div className="flex gap-2">
                {policyDirty && (
                  <button
                    type="button"
                    onClick={() => {
                      setThresholdDraft(modelMetrics.highRiskThreshold);
                      setAutoEscalateDraft(modelMetrics.autoEscalateMelanoma);
                    }}
                    className={btn.secondary}
                  >
                    <XCircle aria-hidden="true" className="h-4 w-4" />
                    {tx("Reset", "আগের মতো")}
                  </button>
                )}
                <button type="submit" disabled={!policyDirty} className={btn.primary}>
                  {tx("Save policy", "নীতি সংরক্ষণ")}
                </button>
              </div>
            </div>
          </div>
        </Panel>
      </form>
    </div>
  );

  /* ---------------- audit ---------------- */

  const auditView = (
    <Panel
      title={tx("Activity log", "কার্যকলাপ লগ")}
      description={tx(
        "Every AI decision, review and admin change is recorded here",
        "প্রতিটি AI সিদ্ধান্ত, রিভিউ ও অ্যাডমিন পরিবর্তন এখানে লেখা থাকে",
      )}
      action={
        <Segmented
          label={tx("Filter by severity", "গুরুত্ব অনুযায়ী")}
          value={severityFilter}
          onChange={setSeverityFilter}
          options={[
            { value: "all", label: tx("All", "সব") },
            { value: "critical", label: tx("Critical", "জরুরি") },
            { value: "warning", label: tx("Warning", "সতর্কতা") },
            { value: "info", label: tx("Info", "তথ্য") },
          ]}
        />
      }
    >
      {filteredLogs.length ? (
        activityList(filteredLogs)
      ) : (
        <p className="rounded-xl bg-[var(--surface-subtle)] px-4 py-10 text-center text-sm text-[var(--muted)]">
          {tx("No entries at this level.", "এই স্তরে কোনো এন্ট্রি নেই।")}
        </p>
      )}
    </Panel>
  );

  const titles: Record<Tab, { title: string; sub: string }> = {
    overview: {
      title: tx("Platform overview", "প্ল্যাটফর্মের সারসংক্ষেপ"),
      sub:
        attentionItems.length === 0
          ? tx("Everything is running smoothly.", "সব কিছু ঠিকঠাক চলছে।")
          : tx(
              `${attentionItems.length} ${attentionItems.length === 1 ? "thing needs" : "things need"} your decision today.`,
              `আজ ${v.d(attentionItems.length)}টি বিষয়ে আপনার সিদ্ধান্ত দরকার।`,
            ),
    },
    users: {
      title: tx("People & access", "ব্যবহারকারী ও অ্যাক্সেস"),
      sub: tx("Approve doctors and manage who can use the platform.", "ডাক্তার অনুমোদন করুন ও কে প্ল্যাটফর্ম ব্যবহার করবে তা ঠিক করুন।"),
    },
    model: {
      title: tx("AI model & policy", "AI মডেল ও নীতি"),
      sub: tx("How accurate the model is, and how its results are prioritised.", "মডেল কতটা নির্ভুল, আর তার ফলাফল কীভাবে অগ্রাধিকার পায়।"),
    },
    audit: {
      title: tx("Activity log", "কার্যকলাপ লগ"),
      sub: tx(`${auditLogs.length} recorded events`, `${v.d(auditLogs.length)}টি লেখা ঘটনা`),
    },
  };

  return (
    <DashboardShell
      role="admin"
      userName={ADMIN}
      userSubtitle={tx("Platform admin", "প্ল্যাটফর্ম অ্যাডমিন")}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
    >
      <div className="space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-[28px]">{titles[activeTab].title}</h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">{titles[activeTab].sub}</p>
          </div>
          {activeTab === "overview" && pendingDoctors.length > 0 && (
            <button type="button" onClick={() => go("users", "doctor")} className={cn(btn.secondary, focusRing)}>
              <BadgeCheck aria-hidden="true" className="h-4 w-4" />
              {tx("Review doctor requests", "ডাক্তারের অনুরোধ দেখুন")}
            </button>
          )}
        </header>

        {activeTab === "overview" && overview}
        {activeTab === "users" && usersView}
        {activeTab === "model" && modelView}
        {activeTab === "audit" && auditView}
      </div>
    </DashboardShell>
  );
}
