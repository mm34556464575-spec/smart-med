import { useParams, useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useDevice, useDeviceHistory, useDeviceMaintenance, useDeviceAlerts } from "@/hooks/useDevices";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge, RiskBadge, SeverityBadge } from "@/components/Badges";
import { ArrowLeft, Sparkles, Activity, Thermometer, Wrench, Bell, Calendar } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

const DeviceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { t, dir } = useI18n();
  const { data: device, isLoading } = useDevice(id);
  const { data: history } = useDeviceHistory(id);
  const { data: maintenance } = useDeviceMaintenance(id);
  const { data: alerts } = useDeviceAlerts(id);
  const [analyzing, setAnalyzing] = useState(false);

  const runAnalysis = async () => {
    if (!id) return;
    setAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-device", { body: { device_id: id } });
      if (error) throw error;
      toast.success("AI analysis complete");
      qc.invalidateQueries({ queryKey: ["device", id] });
      qc.invalidateQueries({ queryKey: ["devices"] });
      qc.invalidateQueries({ queryKey: ["device-alerts", id] });
      qc.invalidateQueries({ queryKey: ["alerts"] });
    } catch (e: any) {
      toast.error(e?.message ?? "Analysis failed");
    } finally {
      setAnalyzing(false);
    }
  };

  if (isLoading || !device) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  const chartData = (history ?? []).map((h) => ({
    time: new Date(h.recorded_at).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    usage: Number(h.usage_hours) || 0,
    temp: Number(h.temperature) || 0,
  }));

  const riskColor = device.risk_level === "critical" ? "destructive" : device.risk_level === "warning" ? "warning" : "success";

  return (
    <div className="space-y-6" dir={dir}>
      <Button variant="ghost" size="sm" onClick={() => navigate("/devices")}>
        <ArrowLeft className="h-4 w-4 rtl-flip" />
        {t.deviceDetail.back}
      </Button>

      {/* Header card */}
      <Card className="overflow-hidden shadow-elegant">
        <div className="gradient-hero h-2" />
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="space-y-2">
              <h1 className="text-2xl md:text-3xl font-bold">{device.name}</h1>
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <span>{device.type}</span><span>·</span>
                <span>{device.department}</span>
                {device.manufacturer && (<><span>·</span><span>{device.manufacturer}</span></>)}
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <StatusBadge status={device.status} />
                <RiskBadge risk={device.risk_level ?? "safe"} />
              </div>
            </div>
            <Button
              onClick={runAnalysis}
              disabled={analyzing}
              className="gradient-accent text-white shadow-md hover:shadow-glow"
            >
              <Sparkles className={cn("h-4 w-4", analyzing && "animate-pulse")} />
              {analyzing ? t.deviceDetail.analyzing : t.deviceDetail.runAnalysis}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Score cards */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">{t.deviceDetail.healthScore}</CardTitle></CardHeader>
          <CardContent>
            <div className="text-5xl font-bold text-success mb-2">{device.health_score}%</div>
            <Progress value={device.health_score} className="h-2" />
          </CardContent>
        </Card>
        <Card className={cn("border-2", riskColor === "destructive" && "border-destructive/40", riskColor === "warning" && "border-warning/40", riskColor === "success" && "border-success/40")}>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" />
              {t.deviceDetail.aiInsights}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={cn("text-5xl font-bold mb-2",
              riskColor === "destructive" && "text-destructive",
              riskColor === "warning" && "text-warning",
              riskColor === "success" && "text-success",
            )}>
              {device.risk_score ?? 0}%
            </div>
            <p className="text-xs text-muted-foreground mb-3">{t.deviceDetail.riskScore}</p>
            {device.ai_recommendation && (
              <div className="p-3 rounded-lg bg-muted/50 border text-sm">
                <p className="font-medium mb-1 text-xs uppercase tracking-wide text-muted-foreground">{t.deviceDetail.recommendation}</p>
                <p>{device.ai_recommendation}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              {t.deviceDetail.usageOverTime}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "0.5rem" }} />
                    <Area type="monotone" dataKey="usage" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#colorUsage)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-sm text-muted-foreground py-12">{t.deviceDetail.noData}</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Thermometer className="h-4 w-4 text-destructive" />
              {t.deviceDetail.tempOverTime}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "0.5rem" }} />
                    <Line type="monotone" dataKey="temp" stroke="hsl(var(--destructive))" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-sm text-muted-foreground py-12">{t.deviceDetail.noData}</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Card>
        <CardContent className="p-4 md:p-6">
          <Tabs defaultValue="alerts" dir={dir}>
            <TabsList className="grid w-full md:w-auto md:inline-flex grid-cols-3">
              <TabsTrigger value="alerts"><Bell className="h-3.5 w-3.5" />{t.deviceDetail.alerts}</TabsTrigger>
              <TabsTrigger value="maintenance"><Wrench className="h-3.5 w-3.5" />{t.deviceDetail.maintenance}</TabsTrigger>
              <TabsTrigger value="history"><Calendar className="h-3.5 w-3.5" />{t.deviceDetail.history}</TabsTrigger>
            </TabsList>

            <TabsContent value="alerts" className="space-y-2 mt-4">
              {(alerts ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">{t.deviceDetail.noData}</p>
              ) : alerts!.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border bg-card">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{a.message}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{new Date(a.created_at).toLocaleString()}</p>
                  </div>
                  <SeverityBadge severity={a.severity} />
                </div>
              ))}
            </TabsContent>

            <TabsContent value="maintenance" className="space-y-2 mt-4">
              {(maintenance ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">{t.deviceDetail.noData}</p>
              ) : maintenance!.map((m) => (
                <div key={m.id} className="p-3 rounded-lg border bg-card">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">{m.maintenance_type}</p>
                    <span className="text-xs text-muted-foreground">{new Date(m.performed_at).toLocaleDateString()}</span>
                  </div>
                  {m.technician && <p className="text-xs text-muted-foreground mt-1">{m.technician}</p>}
                  {m.notes && <p className="text-sm mt-2">{m.notes}</p>}
                </div>
              ))}
            </TabsContent>

            <TabsContent value="history" className="space-y-2 mt-4">
              {(history ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">{t.deviceDetail.noData}</p>
              ) : history!.slice().reverse().slice(0, 10).map((h) => (
                <div key={h.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border bg-card text-sm">
                  <span className="text-muted-foreground text-xs">{new Date(h.recorded_at).toLocaleString()}</span>
                  <div className="flex gap-4">
                    <span><Activity className="inline h-3 w-3 me-1" />{h.usage_hours}h</span>
                    <span><Thermometer className="inline h-3 w-3 me-1" />{h.temperature}°C</span>
                  </div>
                </div>
              ))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default DeviceDetail;
