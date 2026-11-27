import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { AlertTriangle, CalendarClock, ClipboardList, Droplets, Hexagon, Mic } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { dashboardQuery, inspectionsQuery } from "@/services/hives";
import { USE_MOCK } from "@/services/config";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — HiveTrust" },
      { name: "description", content: "Overview of your hives, honey production, reminders and alerts." },
      { property: "og:title", content: "Dashboard — HiveTrust" },
      { property: "og:description", content: "Overview of your hives, honey production, reminders and alerts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(dashboardQuery),
      context.queryClient.ensureQueryData(inspectionsQuery),
    ]);
  },
  component: () => USE_MOCK ? <ClientOnly><Dashboard /></ClientOnly> : <Dashboard />,
});

function Dashboard() {
  const { data } = useSuspenseQuery(dashboardQuery);
  const { data: inspections } = useSuspenseQuery(inspectionsQuery);
  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Your apiary at a glance — November 2026"
        actions={
          <Button asChild className="bg-honey-gradient text-accent-foreground shadow-honey hover:opacity-90">
            <Link to="/voice"><Mic className="size-4" /> Log by voice</Link>
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active hives" value={data.activeHives} hint={USE_MOCK ? "Demo apiaries" : "Active colonies"} icon={Hexagon} />
        <StatCard label="Total inspections" value={inspections.length} hint={USE_MOCK ? "Includes existing demo records" : "All inspection records"} icon={ClipboardList} />
        <StatCard label="Honey this season" value={`${data.seasonHoneyKg} kg`} hint={USE_MOCK ? "Demo production data" : "Season to date"} icon={Droplets} tone="honey" />
        <StatCard label="Due this week" value={data.reminders.length} hint="Inspections scheduled" icon={CalendarClock} tone="honey" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border bg-card p-5 shadow-soft lg:col-span-2">
          <h2 className="font-display text-lg font-semibold">Honey production</h2>
          <p className="text-xs text-muted-foreground">Kilograms harvested per month</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyProduction}>
                <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} width={30} />
                <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Bar dataKey="kg" fill="var(--honey)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-soft">
          <h2 className="font-display text-lg font-semibold">Hive alerts</h2>
          <ul className="mt-4 space-y-3">
            {data.alerts.map((a) => (
              <li key={a.id} className={`flex gap-3 rounded-xl p-3 ${a.level === "critical" ? "bg-destructive/10" : "bg-honey-soft"}`}>
                <AlertTriangle className={`mt-0.5 size-4 shrink-0 ${a.level === "critical" ? "text-destructive" : "text-accent-foreground"}`} />
                <div className="min-w-0 text-sm">
                  <p className="font-semibold">Hive {a.hiveId}</p>
                  <p className="text-muted-foreground">{a.message}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-soft">
          <h2 className="font-display text-lg font-semibold">Upcoming reminders</h2>
          <ul className="mt-4 divide-y">
            {data.reminders.map((r) => (
              <li key={r.hiveId + r.date} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium">{r.task}</p>
                  <p className="text-xs text-muted-foreground">Hive {r.hiveId}</p>
                </div>
                <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">{formatDate(r.date)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-soft lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Recent activity</h2>
            <Button asChild variant="ghost" size="sm"><Link to="/inspections">View all</Link></Button>
          </div>
          <ul className="mt-2 divide-y">
            {data.activities.map((a) => (
              <li key={a.id} className="flex items-center gap-3 py-3 text-sm">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-secondary font-semibold text-secondary-foreground">{a.hiveId.replace("H-", "")}</span>
                <p className="min-w-0 flex-1">{a.text}</p>
                <span className="shrink-0 text-xs text-muted-foreground">{a.time}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
