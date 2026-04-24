import { useI18n } from "@/lib/i18n";
import { useAllAlerts } from "@/hooks/useDevices";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SeverityBadge } from "@/components/Badges";
import { Link } from "react-router-dom";
import { BellRing, BellOff } from "lucide-react";

const Alerts = () => {
  const { t } = useI18n();
  const { data: alerts, isLoading } = useAllAlerts();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl md:text-4xl font-bold text-gradient flex items-center gap-3">
          <BellRing className="h-8 w-8 text-primary" />
          {t.nav.alerts}
        </h1>
        <p className="text-muted-foreground mt-1">{t.dashboard.recentAlerts}</p>
      </header>

      {isLoading ? (
        <div className="space-y-2">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : !alerts || alerts.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <BellOff className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">{t.dashboard.noAlerts}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {alerts.map((a: any) => (
            <Link key={a.id} to={`/devices/${a.device_id}`}>
              <Card className="transition-smooth hover:shadow-elegant hover:border-primary/30">
                <CardContent className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm">{a.message}</p>
                    {a.devices && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {a.devices.name} · {a.devices.type} · {a.devices.department}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">{new Date(a.created_at).toLocaleString()}</p>
                  </div>
                  <SeverityBadge severity={a.severity} />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Alerts;
