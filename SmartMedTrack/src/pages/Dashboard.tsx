import { useI18n } from "@/lib/i18n";
import { useDevices, useAllAlerts } from "@/hooks/useDevices";
import { StatCard } from "@/components/StatCard";
import { Activity, CheckCircle2, AlertTriangle, Wrench, XCircle, Heart, BellRing } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SeverityBadge } from "@/components/Badges";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

const Dashboard = () => {
  const { t } = useI18n();
  const { data: devices, isLoading } = useDevices();
  const { data: alerts } = useAllAlerts();

  const stats = devices
    ? {
        total: devices.length,
        available: devices.filter((d) => d.status === "available").length,
        inUse: devices.filter((d) => d.status === "in_use").length,
        maintenance: devices.filter((d) => d.status === "maintenance").length,
        broken: devices.filter((d) => d.status === "broken").length,
        criticalAlerts: (alerts ?? []).filter((a) => a.severity === "critical").length,
        avgHealth: devices.length
          ? Math.round(devices.reduce((s, d) => s + d.health_score, 0) / devices.length)
          : 0,
      }
    : null;

  const statusData = devices
    ? [
        { name: t.status.available, value: devices.filter((d) => d.status === "available").length, color: "hsl(var(--success))" },
        { name: t.status.in_use, value: devices.filter((d) => d.status === "in_use").length, color: "hsl(var(--primary))" },
        { name: t.status.maintenance, value: devices.filter((d) => d.status === "maintenance").length, color: "hsl(var(--warning))" },
        { name: t.status.broken, value: devices.filter((d) => d.status === "broken").length, color: "hsl(var(--destructive))" },
      ].filter((d) => d.value > 0)
    : [];

  const riskData = devices
    ? [
        { name: t.risk.safe, count: devices.filter((d) => d.risk_level === "safe").length, fill: "hsl(var(--success))" },
        { name: t.risk.warning, count: devices.filter((d) => d.risk_level === "warning").length, fill: "hsl(var(--warning))" },
        { name: t.risk.critical, count: devices.filter((d) => d.risk_level === "critical").length, fill: "hsl(var(--destructive))" },
      ]
    : [];

  if (isLoading || !stats) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-80" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl md:text-4xl font-bold text-gradient">{t.dashboard.title}</h1>
        <p className="text-muted-foreground mt-1">{t.dashboard.subtitle}</p>
      </header>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <StatCard label={t.dashboard.totalDevices} value={stats.total} icon={Activity} variant="primary" />
        <StatCard label={t.dashboard.available} value={stats.available} icon={CheckCircle2} variant="success" />
        <StatCard label={t.dashboard.inUse} value={stats.inUse} icon={Activity} variant="primary" />
        <StatCard label={t.dashboard.maintenance} value={stats.maintenance} icon={Wrench} variant="warning" />
        <StatCard label={t.dashboard.broken} value={stats.broken} icon={XCircle} variant="danger" />
        <StatCard label={t.dashboard.criticalAlerts} value={stats.criticalAlerts} icon={AlertTriangle} variant="danger" />
        <StatCard label={t.dashboard.avgHealth} value={`${stats.avgHealth}%`} icon={Heart} variant="success" />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t.dashboard.deviceStatus}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={45}>
                    {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "0.5rem",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-3 justify-center mt-2">
              {statusData.map((d) => (
                <div key={d.name} className="flex items-center gap-1.5 text-xs">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                  {d.name} ({d.value})
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t.dashboard.riskOverview}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={riskData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "0.5rem",
                    }}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent alerts */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2 text-lg">
            <BellRing className="h-5 w-5 text-primary" />
            {t.dashboard.recentAlerts}
          </CardTitle>
          <Link to="/alerts">
            <Button variant="ghost" size="sm">{t.dashboard.viewAll}</Button>
          </Link>
        </CardHeader>
        <CardContent>
          {!alerts || alerts.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">{t.dashboard.noAlerts}</p>
          ) : (
            <div className="space-y-2">
              {alerts.slice(0, 5).map((a: any) => (
                <Link
                  key={a.id}
                  to={`/devices/${a.device_id}`}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg border bg-card hover:bg-muted/50 transition-smooth"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{a.message}</p>
                    {a.devices && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {a.devices.name} · {a.devices.department}
                      </p>
                    )}
                  </div>
                  <SeverityBadge severity={a.severity} />
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
