import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "@/lib/i18n";
import { useDevices } from "@/hooks/useDevices";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge, RiskBadge } from "@/components/Badges";
import { Search, PlusCircle, Eye } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const Devices = () => {
  const { t } = useI18n();
  const { data: devices, isLoading } = useDevices();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [deptFilter, setDeptFilter] = useState<string>("all");

  const departments = useMemo(() => {
    if (!devices) return [];
    return Array.from(new Set(devices.map((d) => d.department)));
  }, [devices]);

  const filtered = useMemo(() => {
    if (!devices) return [];
    return devices.filter((d) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.type.toLowerCase().includes(q) ||
        (d.serial_number ?? "").toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || d.status === statusFilter;
      const matchDept = deptFilter === "all" || d.department === deptFilter;
      return matchSearch && matchStatus && matchDept;
    });
  }, [devices, search, statusFilter, deptFilter]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gradient">{t.devices.title}</h1>
          <p className="text-muted-foreground mt-1">{t.devices.subtitle}</p>
        </div>
        <Link to="/devices/new">
          <Button className="gradient-primary text-white shadow-md hover:shadow-glow transition-smooth">
            <PlusCircle className="h-4 w-4" />
            {t.nav.addDevice}
          </Button>
        </Link>
      </header>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 grid md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t.devices.search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ps-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger><SelectValue placeholder={t.devices.filterStatus} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t.devices.all}</SelectItem>
              <SelectItem value="available">{t.status.available}</SelectItem>
              <SelectItem value="in_use">{t.status.in_use}</SelectItem>
              <SelectItem value="maintenance">{t.status.maintenance}</SelectItem>
              <SelectItem value="broken">{t.status.broken}</SelectItem>
            </SelectContent>
          </Select>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger><SelectValue placeholder={t.devices.filterDept} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t.devices.all}</SelectItem>
              {departments.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="space-y-2">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground mb-4">{t.devices.noDevices}</p>
            <Link to="/devices/new">
              <Button variant="outline"><PlusCircle className="h-4 w-4" />{t.devices.addFirst}</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((d) => (
            <Link key={d.id} to={`/devices/${d.id}`}>
              <Card className="h-full transition-smooth hover:shadow-elegant hover:border-primary/30 cursor-pointer">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold truncate">{d.name}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">{d.type} · {d.department}</p>
                    </div>
                    <StatusBadge status={d.status} />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-muted-foreground">{t.devices.health}</span>
                      <span className="font-semibold">{d.health_score}%</span>
                    </div>
                    <Progress value={d.health_score} className="h-1.5" />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <RiskBadge risk={d.risk_level ?? "safe"} />
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Eye className="h-3 w-3" /> {t.devices.view}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Devices;
