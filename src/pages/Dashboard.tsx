import { useQuery } from "@tanstack/react-query";
import {
  Users,
  ShoppingCart,
  FileText,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Package,
  Loader2,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { StatusBadge } from "@/components/StatusBadge";
import { getDashboardStats, getUsers, getProducts } from "@/services/adminApi";

// Dados mock para gráficos (enquanto não temos endpoint específico)
const chartVisitsData = [
  { day: "1", visits: 120, unique: 80 },
  { day: "5", visits: 180, unique: 120 },
  { day: "10", visits: 150, unique: 100 },
  { day: "15", visits: 220, unique: 150 },
  { day: "20", visits: 190, unique: 130 },
  { day: "25", visits: 250, unique: 170 },
  { day: "30", visits: 280, unique: 190 },
];

const chartOrderStatusData = [
  { name: "Pending", value: 12, fill: "hsl(38, 92%, 50%)" },
  { name: "Processing", value: 8, fill: "hsl(215, 90%, 52%)" },
  { name: "Completed", value: 25, fill: "hsl(165, 70%, 42%)" },
  { name: "Cancelled", value: 3, fill: "hsl(0, 70%, 50%)" },
];

const activityIcons: Record<string, string> = {
  order: "🛒",
  rfq: "📋",
  user: "👤",
  product: "📦",
  login: "🔐",
  profile_updated: "✏️",
  cart_updated: "🛒",
  product_viewed: "👁️",
};

export default function Dashboard() {
  // Fetch dados reais da API com tipos corretos ✅
  const { data: statsData, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: getDashboardStats,
    refetchInterval: 30000,
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['latestUsers'],
    queryFn: () => getUsers(5, 0),
  });

  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ['topProducts'],
    queryFn: () => getProducts(5),
  });

  // Loading state
  if (statsLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Carregando dashboard...</span>
      </div>
    );
  }

  // Error state
  if (statsError) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <AlertTriangle className="h-8 w-8 text-destructive" />
        <span className="ml-3 text-destructive">Erro ao carregar dados</span>
      </div>
    );
  }

  // ✅ Acessar dados corretamente: statsData?.data?.stats
  const stats = statsData?.data?.stats;
  const activities = statsData?.data?.recent_activities || [];
  const users = usersData?.data || [];
  const products = productsData?.data || [];

  // KPIs com dados reais
  const realKpis = [
    { 
      label: "Total Users", 
      value: stats?.users?.toLocaleString() || "0", 
      change: "+12.5%", 
      icon: Users, 
      gradient: "gradient-primary" 
    },
    { 
      label: "Orders", 
      value: stats?.orders?.toLocaleString() || "0", 
      change: "+8.2%", 
      icon: ShoppingCart, 
      gradient: "gradient-accent" 
    },
    { 
      label: "RFQs Pending", 
      value: stats?.rfqs_pending?.toLocaleString() || "0", 
      change: "+23.1%", 
      icon: FileText, 
      gradient: "gradient-warm" 
    },
    { 
      label: "Revenue", 
      value: `Kz ${(stats?.total_revenue || 0).toLocaleString('pt-AO')}`, 
      change: "+15.3%", 
      icon: DollarSign, 
      gradient: "gradient-cool" 
    },
  ];

  // Alerts baseados em dados reais
  const alerts = [
    {
      id: "1",
      type: stats?.rfqs_pending && stats.rfqs_pending > 10 ? "warning" : "info",
      message: `${stats?.rfqs_pending || 0} RFQs pendentes de análise`,
      time: "Agora",
    },
    {
      id: "2",
      type: stats?.messages_unread && stats.messages_unread > 0 ? "warning" : "info",
      message: `${stats?.messages_unread || 0} mensagens não lidas`,
      time: "Agora",
    },
    {
      id: "3",
      type: "info",
      message: `${stats?.products || 0} produtos ativos no catálogo`,
      time: "Agora",
    },
  ].filter(a => a.type === "warning" || !a.message.includes("0"));

  return (
    <div className="space-y-6">
      {/* Header da página */}
      <div>
        <h1 className="text-3xl font-heading font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back, here's what's happening today.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {realKpis.map((kpi) => (
          <div key={kpi.label} className="kpi-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{kpi.label}</p>
                <p className="text-3xl font-bold font-heading mt-1">{kpi.value}</p>
                <div className="flex items-center gap-1 mt-2">
                  <TrendingUp className="h-3.5 w-3.5 text-success" />
                  <span className="text-xs font-medium text-success">{kpi.change}</span>
                  <span className="text-xs text-muted-foreground">vs last month</span>
                </div>
              </div>
              <div className={`w-10 h-10 rounded-xl ${kpi.gradient} flex items-center justify-center`}>
                <kpi.icon className="h-5 w-5 text-primary-foreground" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="dashboard-card lg:col-span-2">
          <h3 className="font-heading font-semibold mb-4">Visits — Last 30 Days</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartVisitsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 16% 90%)" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} interval={4} />
              <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip />
              <Line type="monotone" dataKey="visits" stroke="hsl(215 90% 52%)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="unique" stroke="hsl(165 70% 42%)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="dashboard-card">
          <h3 className="font-heading font-semibold mb-4">Orders by Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={chartOrderStatusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                {chartOrderStatusData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 mt-2">
            {chartOrderStatusData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5 text-xs">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.fill }} />
                {d.name}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent Activity */}
        <div className="dashboard-card">
          <h3 className="font-heading font-semibold mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {activities.length > 0 ? (
              activities.slice(0, 5).map((a) => (
                <div key={a.id} className="flex items-start gap-3 text-sm">
                  <span className="text-lg">{activityIcons[a.action] || "📌"}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{a.description || a.action}</p>
                    <p className="text-xs text-muted-foreground">{a.user_name || a.user_email || 'Sistema'}</p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(a.created_at).toLocaleDateString('pt-AO', { day: '2-digit', month: 'short' })}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">Nenhuma atividade recente</p>
            )}
          </div>
        </div>

        {/* Alerts */}
        <div className="dashboard-card">
          <h3 className="font-heading font-semibold mb-4">Alerts</h3>
          <div className="space-y-3">
            {alerts.map((a) => (
              <div key={a.id} className="flex items-start gap-3 text-sm p-3 rounded-xl bg-muted/50">
                <AlertTriangle className={`h-4 w-4 mt-0.5 shrink-0 ${
                  a.type === "error" ? "text-destructive" : 
                  a.type === "warning" ? "text-warning" : "text-info"
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm">{a.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="dashboard-card">
          <h3 className="font-heading font-semibold mb-4">Top Products</h3>
          <div className="space-y-3">
            {products.length > 0 ? (
              products.map((p, i) => (
                <div key={p.id} className="flex items-center gap-3 text-sm">
                  <span className="w-6 h-6 rounded-md bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.view_count} views</p>
                  </div>
                  <span className="text-sm font-semibold">Kz {(typeof p.price === 'number' ? p.price : parseFloat(p.price)) / 1000 | 0}K</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">Nenhum produto encontrado</p>
            )}
          </div>
        </div>
      </div>

      {/* Latest Users */}
      <div className="dashboard-card mt-4">
        <h3 className="font-heading font-semibold mb-4">Latest Users</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground border-b">
                <th className="pb-3 font-medium">User</th>
                <th className="pb-3 font-medium">Company</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {usersLoading ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center">
                    <Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground" />
                  </td>
                </tr>
              ) : users.length > 0 ? (
                users.map((u) => (
                  <tr key={u.id} className="border-b border-border/50 last:border-0">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold overflow-hidden">
                          {/* ✅ Corrigido: avatar_url, não avatar */}
                          {u.avatar_url ? (
                            <img src={u.avatar_url} alt={u.name} className="w-full h-full object-cover" />
                          ) : (
                            u.name.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{u.name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3">{u.company || '—'}</td>
                    <td className="py-3">
                      <StatusBadge status={u.is_active ? 'active' : 'inactive'} />
                    </td>
                    <td className="py-3 text-muted-foreground">
                      {new Date(u.created_at).toLocaleDateString('pt-AO')}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-muted-foreground">
                    Nenhum usuário encontrado
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}