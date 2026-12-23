
import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  AudioLines,
  ClipboardList,
  Droplets,
  Hexagon,
  Mic,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  dashboardQuery,
  inspectionsQuery,
} from "@/services/hives";
import { USE_MOCK } from "@/services/config";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/lib/auth/AuthProvider";
import { apiariesQuery } from "@/services/apiaries";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — HiveTrust" },
      {
        name: "description",
        content:
          "Your intelligent beekeeping and apiary management overview.",
      },
      { property: "og:title", content: "Dashboard — HiveTrust" },
      {
        property: "og:description",
        content: "Your intelligent beekeeping and apiary management overview.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),

  component: () =>
    USE_MOCK ? (
      <ClientOnly>
        <Dashboard />
      </ClientOnly>
    ) : (
      <Dashboard />
    ),
});

function formatMonth(value: string) {
  const [year, month] = value.split("-");
  if (!year || !month) return value;

  const date = new Date(Number(year), Number(month) - 1);
  return date.toLocaleDateString("en-IN", {
    month: "short",
    year: "2-digit",
  });
}

function Dashboard() {
  const { user } = useAuth();
  const { data: apiaries, isPending: apiariesPending, isError: apiariesError } = useQuery(apiariesQuery);
  const { data } = useSuspenseQuery(dashboardQuery);
  const { data: inspections } = useSuspenseQuery(inspectionsQuery);

  const criticalAlerts = data.alerts.filter(
    (alert) => alert.level === "critical"
  ).length;

  const totalAlerts = data.alerts.length;

  const latestProduction =
    data.monthlyProduction.length > 0
      ? data.monthlyProduction[data.monthlyProduction.length - 1]
      : null;

  if (!apiariesPending && !apiariesError && apiaries?.length === 0) {
    return (
      <>
        <PageHeader
          title="Welcome to your apiary"
          subtitle="Create your first apiary to start building your HiveTrust workspace."
        />
        <section className="relative mx-auto max-w-3xl overflow-hidden rounded-3xl bg-[#244B35] p-7 text-white shadow-[0_12px_35px_rgba(36,75,53,0.14)] sm:p-10">
          <div className="pointer-events-none absolute -right-12 -top-16 size-64 rounded-full border border-white/10" />
          <div className="relative max-w-xl">
            <div className="grid size-12 place-items-center rounded-2xl bg-[#F2C66D]/15 text-[#F2C66D]">
              <Hexagon className="size-6" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-semibold sm:text-3xl">
              A fresh start for your colonies.
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/75">
              Your account is ready. Add an apiary to begin organizing your
              beekeeping records. Your dashboard will fill in as you add data.
            </p>
            <Button
              asChild
              className="mt-6 bg-[#F2C66D] text-[#263C2C] hover:bg-[#E8B94F]"
            >
              <Link to="/apiaries/new">
                <Plus className="mr-2 size-4" />
                Create Your First Apiary
              </Link>
            </Button>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Apiary overview"
        subtitle="A clearer view of your colonies, harvests and hive health."
        actions={
          <Button
            asChild
            className="bg-[#244B35] text-white shadow-sm hover:bg-[#193C2A]"
          >
            <Link to="/voice">
              <Mic className="mr-2 size-4" />
              Talk to HiveTrust
            </Link>
          </Button>
        }
      />

      {/* Welcome / intelligence panel */}
      <section className="relative overflow-hidden rounded-3xl bg-[#244B35] p-6 text-white shadow-[0_12px_35px_rgba(36,75,53,0.14)] sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-20 size-72 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-2 -top-10 size-52 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-36 size-56 rounded-full bg-[#F2C66D]/10 blur-3xl" />

        <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-[#E9D9A9]">
              <Sparkles className="size-3.5" />
              Your beekeeping intelligence centre
            </div>

            <h2 className="font-display text-2xl font-semibold leading-tight sm:text-3xl">
              Every colony has a story.
              <span className="block text-[#F2C66D]">
                Stay ahead of it.
              </span>
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
              Track hive health, record field observations and understand
              your honey production from one place.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                asChild
                className="bg-[#F2C66D] text-[#263C2C] hover:bg-[#E8B94F]"
              >
                <Link to="/voice">
                  <Mic className="mr-2 size-4" />
                  Start a voice inspection
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                <Link to="/hives">
                  View my hives
                  <ArrowUpRight className="ml-2 size-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="hidden min-w-44 flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/[0.07] p-5 text-center lg:flex">
            <div className="grid size-14 place-items-center rounded-2xl bg-[#F2C66D]/15 text-[#F2C66D]">
              <AudioLines className="size-7" />
            </div>
            <p className="mt-3 font-display text-lg font-semibold">
              Voice-first
            </p>
            <p className="mt-1 max-w-32 text-xs leading-5 text-white/65">
              Speak naturally in Hindi, English or Hinglish
            </p>
          </div>
        </div>
      </section>

      {/* Key metrics */}
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#244B35]">
            Apiary at a glance
          </h2>
          <span className="text-xs text-muted-foreground">
            {USE_MOCK && !user ? "Demo data" : "Live records"}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Active colonies"
            value={data.activeHives}
            detail="Currently active hives"
            icon={Hexagon}
            accent="green"
          />

          <MetricCard
            label="Inspections logged"
            value={inspections.length}
            detail="Recorded colony observations"
            icon={ClipboardList}
            accent="sage"
          />

          <MetricCard
            label="Honey this year"
            value={`${data.seasonHoneyKg} kg`}
            detail="Recorded harvest production"
            icon={Droplets}
            accent="gold"
          />

          <MetricCard
            label="Open hive alerts"
            value={totalAlerts}
            detail={
              criticalAlerts > 0
                ? `${criticalAlerts} critical require attention`
                : "Based on recorded hive alerts"
            }
            icon={AlertTriangle}
            accent={criticalAlerts > 0 ? "red" : "sage"}
          />
        </div>
      </section>

      {/* Analytics and colony health */}
      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.85fr)]">
        <section className="min-w-0 rounded-3xl border border-[#E8E1D2] bg-[#FFFEFA] p-5 shadow-[0_5px_20px_rgba(54,65,43,0.04)] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <div className="grid size-9 place-items-center rounded-xl bg-[#F5EBD5] text-[#96702B]">
                  <TrendingUp className="size-4" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#244B35]">
                    Honey production
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Recorded harvest by month
                  </p>
                </div>
              </div>
            </div>

            {latestProduction && (
              <div className="rounded-xl bg-[#F5F3E9] px-3 py-2 text-right">
                <p className="text-[11px] text-muted-foreground">
                  Latest recorded month
                </p>
                <p className="font-display text-lg font-semibold text-[#244B35]">
                  {latestProduction.kg} kg
                </p>
              </div>
            )}
          </div>

          {data.monthlyProduction.length > 0 ? (
            <div className="mt-6 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.monthlyProduction}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  barCategoryGap="38%"
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="#EAE6DA"
                    strokeDasharray="4 5"
                  />
                  <XAxis
                    dataKey="month"
                    tickFormatter={(value) => formatMonth(String(value))}
                    stroke="#829083"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    dy={9}
                  />
                  <YAxis
                    stroke="#829083"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    width={38}
                  />
                  <Tooltip
                    cursor={{ fill: "#F4F1E8" }}
                    formatter={(value) => [`${value} kg`, "Harvest"]}
                    labelFormatter={(label) =>
                      formatMonth(String(label))
                    }
                    contentStyle={{
                      background: "#FFFEFA",
                      border: "1px solid #E8E1D2",
                      borderRadius: 12,
                      boxShadow: "0 8px 24px rgba(0,0,0,0.07)",
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="kg"
                    name="Honey harvested"
                    fill="#D9AD51"
                    radius={[7, 7, 2, 2]}
                    maxBarSize={54}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-6 grid h-64 place-items-center rounded-2xl bg-[#F7F5EE]">
              <div className="text-center">
                <Droplets className="mx-auto size-8 text-[#B8A77E]" />
                <p className="mt-3 text-sm font-medium text-[#244B35]">
                  No production records yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Recorded harvests will appear here.
                </p>
              </div>
            </div>
          )}

          <div className="mt-3 flex items-center gap-2 border-t border-[#EEE9DE] pt-4 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-[#D9AD51]" />
            Production figures are based on recorded honey batches.
          </div>
        </section>

        {/* Hive alerts */}
        <section className="rounded-3xl border border-[#E8E1D2] bg-[#FFFEFA] p-5 shadow-[0_5px_20px_rgba(54,65,43,0.04)] sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#244B35]">
                Colony health
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Issues from recorded observations
              </p>
            </div>

            <div className="grid size-10 place-items-center rounded-xl bg-[#F8EBD6] text-[#A87528]">
              <Activity className="size-5" />
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-[#F5F3E9] p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#58675A]">
                Open alerts
              </span>
              <span className="font-display text-2xl font-semibold text-[#244B35]">
                {totalAlerts}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F9E4DF] px-2.5 py-1 text-xs font-medium text-[#A53D31]">
                <span className="size-1.5 rounded-full bg-[#C84F40]" />
                {criticalAlerts} critical
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8EBCF] px-2.5 py-1 text-xs font-medium text-[#876323]">
                <span className="size-1.5 rounded-full bg-[#C69A42]" />
                {totalAlerts - criticalAlerts} other
              </span>
            </div>
          </div>

          {data.alerts.length > 0 ? (
            <ul className="mt-4 space-y-3">
              {data.alerts.map((alert) => {
                const critical = alert.level === "critical";

                return (
                  <li
                    key={alert.id}
                    className={`rounded-2xl border p-3.5 ${
                      critical
                        ? "border-[#F0D1C9] bg-[#FFF5F2]"
                        : "border-[#EEE3C9] bg-[#FFFAEF]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl ${
                          critical
                            ? "bg-[#F8DFD9] text-[#B3483D]"
                            : "bg-[#F5E8C9] text-[#92702D]"
                        }`}
                      >
                        <AlertTriangle className="size-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[#263C2C]">
                            Hive {alert.hiveId}
                          </p>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                              critical
                                ? "bg-[#F8DFD9] text-[#A33C32]"
                                : "bg-[#F5E8C9] text-[#876323]"
                            }`}
                          >
                            {critical ? "Critical" : "Attention"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-5 text-[#697468]">
                          {alert.message}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="mt-5 rounded-2xl bg-[#F1F6EF] p-5 text-center">
              <ShieldCheck className="mx-auto size-7 text-[#477451]" />
              <p className="mt-2 text-sm font-medium text-[#315A3A]">
                No open alerts
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                No issues are currently listed in your alert records.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Recent activity */}
      <section className="mt-6 rounded-3xl border border-[#E8E1D2] bg-[#FFFEFA] p-5 shadow-[0_5px_20px_rgba(54,65,43,0.04)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#244B35]">
              Recent field activity
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              The latest observations recorded across your apiary
            </p>
          </div>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-[#DDE5D9] text-[#315A3A] hover:bg-[#F1F6EF]"
          >
            <Link to="/inspections">
              All inspections
              <ArrowUpRight className="ml-2 size-3.5" />
            </Link>
          </Button>
        </div>

        {data.activities.length > 0 ? (
          <ul className="mt-5 grid gap-3 md:grid-cols-2">
            {data.activities.map((activity) => (
              <li
                key={activity.id}
                className="flex min-w-0 items-start gap-3 rounded-2xl border border-[#EEE9DE] bg-[#FCFBF6] p-4"
              >
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#E7EFE3] font-display font-semibold text-[#315A3A]">
                  {activity.hiveId.replace("H-", "")}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-5 text-[#354438]">
                    {activity.text}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Hive {activity.hiveId} · {activity.time}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-5 rounded-2xl bg-[#F7F5EE] p-6 text-center">
            <ClipboardList className="mx-auto size-7 text-[#9A9B84]" />
            <p className="mt-2 text-sm font-medium text-[#455747]">
              No recent activity
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              New inspection records will appear here.
            </p>
          </div>
        )}
      </section>

      {/* Voice assistant callout */}
      <section className="mt-6 mb-2 flex flex-col gap-4 rounded-3xl border border-[#E5DFC9] bg-[#F4F0E3] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#244B35] text-[#F2C66D]">
            <Mic className="size-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-[#244B35]">
              Your apiary, your voice.
            </h2>
            <p className="mt-1 max-w-xl text-sm leading-5 text-[#697468]">
              Record an observation or ask HiveTrust for help in Hindi,
              English or Hinglish.
            </p>
          </div>
        </div>

        <Button
          asChild
          className="shrink-0 bg-[#244B35] text-white hover:bg-[#193C2A]"
        >
          <Link to="/voice">
            Open voice assistant
            <ArrowUpRight className="ml-2 size-4" />
          </Link>
        </Button>
      </section>
    </>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: React.ElementType;
  accent: "green" | "sage" | "gold" | "red";
}) {
  const accents = {
    green: {
      surface: "bg-[#E7EFE3]",
      icon: "bg-[#D6E5D2] text-[#315A3A]",
      value: "text-[#244B35]",
    },
    sage: {
      surface: "bg-[#EEF2E9]",
      icon: "bg-[#DCE8D8] text-[#477451]",
      value: "text-[#244B35]",
    },
    gold: {
      surface: "bg-[#FBF2DF]",
      icon: "bg-[#F4E3B9] text-[#94702D]",
      value: "text-[#5C4926]",
    },
    red: {
      surface: "bg-[#FFF0EC]",
      icon: "bg-[#F8DDD6] text-[#B3483D]",
      value: "text-[#873D34]",
    },
  };

  const style = accents[accent];

  return (
    <div className="group rounded-2xl border border-[#E8E1D2] bg-[#FFFEFA] p-5 shadow-[0_4px_16px_rgba(54,65,43,0.035)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_9px_24px_rgba(54,65,43,0.08)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#657267]">{label}</p>
          <p
            className={`mt-3 font-display text-3xl font-semibold tracking-tight ${style.value}`}
          >
            {value}
          </p>
        </div>

        <div
          className={`grid size-11 shrink-0 place-items-center rounded-2xl ${style.icon}`}
        >
          <Icon className="size-5" />
        </div>
      </div>

      <div className={`mt-4 rounded-lg px-2.5 py-2 ${style.surface}`}>
        <p className="text-xs font-medium text-[#58675A]">{detail}</p>
      </div>
    </div>
  );
}
