import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Users,
  ShoppingCart,
  DollarSign,
  FileText,
  Loader2,
  AlertCircle,
  RefreshCw,
  BarChart2,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAnalytics } from "@/services/adminApi";

// ============================================================================
// Types
// ============================================================================

type Period = "7d" | "30d" | "90d" | "365d";

interface KPI {
  label: string;
  value: string;
  change: number;
  icon: React.ElementType;
  gradient: string;
}

// ============================================================================
// Colours used across charts
// ============================================================================

const CHART_COLORS = {
  primary: "hsl(215, 90%, 52%)",
  accent: "hsl(165, 70%, 42%)",
  warm: "hsl(38, 92%, 50%)",
  danger: "hsl(0, 70%, 50%)",
  purple: "hsl(265, 70%, 55%)",
};

const PIE_COLORS = [
  CHART_COLORS.primary,
  CHART_COLORS.accent,
  CHART_COLORS.warm,
  CHART_COLORS.danger,
  CHART_COLORS.purple,
];

const PERIOD_OPTIONS: { value: Period; label: string }[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "365d", label: "Last year" },
];

// ============================================================================
// Helpers
// ============================================================================

const formatCurrency = (v: number) =>
  v >= 1_000_000
    ? `Kz ${(v / 1_000_000).toFixed(1)}M`
    : v >= 1_000
    ? `Kz ${(v / 1_000).toFixed(0)}K`
    : `Kz ${v.toLocaleString("pt-AO")}`;

const formatChange = (change: number) => {
  const sign = change >= 0 ? "+" : "";
  return `${sign}${change.toFixed(1)}%`;
};

// ============================================================================
// Sub-components
// ============================================================================

function KPICard({ kpi }: { kpi: KPI }) {
  const positive = kpi.change >= 0;
  return (
    <div className="kpi-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{kpi.label}</p>
          <p className="text-3xl font-bold font-heading mt-1">{kpi.value}</p>
          <div className="flex items-center gap-1 mt-2">
            {positive ? (
              <ArrowUpRight className="h-3.5 w-3.5 text-success" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5 text-destructive" />
            )}
            <span
              className={`text-xs font-medium ${
                positive ? "text-success" : "text-destructive"
              }`}
            >
              {formatChange(kpi.change)}
            </span>
            <span className="text-xs text-muted-foreground">vs prev. period</span>
          </div>
        </div>
        <div
          className={`w-10 h-10 rounded-xl ${kpi.gradient} flex items-center justify-center`}
        >
          <kpi.icon className="h-5 w-5 text-primary-foreground" />
        </div>
      </div>
    </div>
  );
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="dashboard-card">
      <h3 className="font-heading font-semibold mb-4">{title}</h3>
      {children}
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<Period>("30d");

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["analytics", period],
    queryFn: () => getAnalytics(period),
    retry: 2,
    staleTime: 5 * 60 * 1000,
  });

  // ── Loading / Error ────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading analytics...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <AlertCircle className="h-8 w-8 text-destructive" />
        <span className="ml-3 text-destructive">
          Error: {(error as Error).message}
        </span>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="ml-4">
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry
        </Button>
      </div>
    );
  }

  // ── Derived data ──────────────────────────────────────────────────────────

  const analytics = data?.data;

  // KPIs
  const kpis: KPI[] = [
    {
      label: "Total Revenue",
      value: formatCurrency(analytics?.revenue?.total ?? 0),
      change: analytics?.revenue?.change ?? 0,
      icon: DollarSign,
      gradient: "gradient-cool",
    },
    {
      label: "Orders",
      value: (analytics?.orders?.total ?? 0).toLocaleString(),
      change: analytics?.orders?.change ?? 0,
      icon: ShoppingCart,
      gradient: "gradient-accent",
    },
    {
      label: "New Users",
      value: (analytics?.users?.new ?? 0).toLocaleString(),
      change: analytics?.users?.change ?? 0,
      icon: Users,
      gradient: "gradient-primary",
    },
    {
      label: "RFQs Submitted",
      value: (analytics?.rfqs?.total ?? 0).toLocaleString(),
      change: analytics?.rfqs?.change ?? 0,
      icon: FileText,
      gradient: "gradient-warm",
    },
  ];

  // Chart data — use API data if available, otherwise structured empty arrays
  const revenueOverTime: { date: string; revenue: number; orders: number }[] =
    analytics?.revenue?.over_time ?? [];

  const userGrowth: { date: string; new_users: number; active_users: number }[] =
    analytics?.users?.growth ?? [];

  const ordersByStatus: { name: string; value: number }[] =
    analytics?.orders?.by_status ?? [
      { name: "Pending", value: 0 },
      { name: "Processing", value: 0 },
      { name: "Completed", value: 0 },
      { name: "Cancelled", value: 0 },
    ];

  const topProducts: { name: string; revenue: number; units: number }[] =
    analytics?.products?.top ?? [];

  const rfqConversion: { month: string; submitted: number; quoted: number; accepted: number }[] =
    analytics?.rfqs?.funnel ?? [];

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">
            Performance metrics and business insights.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select
            value={period}
            onValueChange={(v) => setPeriod(v as Period)}
          >
            <SelectTrigger className="w-44 h-9">
              <BarChart2 className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PERIOD_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={() => refetch()} className="h-9">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <KPICard key={kpi.label} kpi={kpi} />
        ))}
      </div>

      {/* Revenue + Orders over time */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Revenue Over Time">
          <div className="lg:col-span-2">
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={revenueOverTime}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 16% 90%)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => formatCurrency(v)}
                />
                <Tooltip
                  formatter={(v: number) => [formatCurrency(v), "Revenue"]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke={CHART_COLORS.primary}
                  strokeWidth={2}
                  fill="url(#colorRevenue)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        {/* Orders by status */}
        <SectionCard title="Orders by Status">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={ordersByStatus}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                dataKey="value"
                paddingAngle={3}
              >
                {ordersByStatus.map((_, i) => (
                  <Cell
                    key={i}
                    fill={PIE_COLORS[i % PIE_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-x-4 gap-y-2 mt-2">
            {ordersByStatus.map((d, i) => (
              <div key={d.name} className="flex items-center gap-1.5 text-xs">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                />
                {d.name}
                <span className="text-muted-foreground">({d.value})</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* User Growth + RFQ Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="User Growth">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={userGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 16% 90%)" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line
                type="monotone"
                dataKey="new_users"
                name="New Users"
                stroke={CHART_COLORS.primary}
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="active_users"
                name="Active Users"
                stroke={CHART_COLORS.accent}
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </SectionCard>

        <SectionCard title="RFQ Conversion Funnel">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={rfqConversion}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 16% 90%)" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="submitted" name="Submitted" fill={CHART_COLORS.warm} radius={[4, 4, 0, 0]} />
              <Bar dataKey="quoted" name="Quoted" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} />
              <Bar dataKey="accepted" name="Accepted" fill={CHART_COLORS.accent} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>
      </div>

      {/* Top Products */}
      <SectionCard title="Top Products by Revenue">
        {topProducts.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={topProducts} layout="vertical">
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(220 16% 90%)"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => formatCurrency(v)}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={120}
                />
                <Tooltip
                  formatter={(v: number) => [formatCurrency(v), "Revenue"]}
                />
                <Bar
                  dataKey="revenue"
                  fill={CHART_COLORS.primary}
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>

            {/* Table below chart */}
            <div className="mt-4 space-y-2">
              {topProducts.map((p, i) => (
                <div
                  key={p.name}
                  className="flex items-center gap-3 text-sm p-3 rounded-lg bg-muted/30"
                >
                  <span className="w-6 h-6 rounded-md bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">
                    {i + 1}
                  </span>
                  <span className="flex-1 font-medium truncate">{p.name}</span>
                  <span className="text-muted-foreground text-xs">
                    {p.units} units
                  </span>
                  <span className="font-semibold">{formatCurrency(p.revenue)}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-10">
            No product data available for this period.
          </p>
        )}
      </SectionCard>
    </div>
  );
}