import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Activity, PlusCircle, BellRing, Languages, Stethoscope } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const AppLayout = () => {
  const { t, lang, setLang, dir } = useI18n();

  const navItems = [
    { to: "/", icon: LayoutDashboard, label: t.nav.dashboard, end: true },
    { to: "/devices", icon: Activity, label: t.nav.devices },
    { to: "/devices/new", icon: PlusCircle, label: t.nav.addDevice },
    { to: "/alerts", icon: BellRing, label: t.nav.alerts },
  ];

  return (
    <div className="min-h-screen flex w-full bg-background" dir={dir}>
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-sidebar text-sidebar-foreground border-e border-sidebar-border">
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl gradient-hero flex items-center justify-center shadow-glow">
              <Stethoscope className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-base text-white">{t.appName}</h1>
              <p className="text-[10px] text-sidebar-foreground/70">{t.appTagline}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-smooth",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-md"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-white",
                )
              }
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-sidebar-border">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            className="w-full justify-start text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-white"
          >
            <Languages className="h-4 w-4" />
            {t.common.language}
          </Button>
        </div>
      </aside>

      {/* Mobile top nav */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 bg-sidebar text-sidebar-foreground border-b border-sidebar-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg gradient-hero flex items-center justify-center">
            <Stethoscope className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-sm text-white">{t.appName}</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLang(lang === "ar" ? "en" : "ar")}
          className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-white"
        >
          <Languages className="h-4 w-4" />
        </Button>
      </div>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0 pt-14 md:pt-0 pb-20 md:pb-0">
        <div className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          <Outlet />
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-sidebar text-sidebar-foreground border-t border-sidebar-border grid grid-cols-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-smooth",
                isActive ? "text-sidebar-primary" : "text-sidebar-foreground/70",
              )
            }
          >
            <item.icon className="h-5 w-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
