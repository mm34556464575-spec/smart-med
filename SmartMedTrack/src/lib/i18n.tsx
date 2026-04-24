import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type Lang = "ar" | "en";

const translations = {
  en: {
    appName: "SmartMedTrack",
    appTagline: "AI-Powered Medical Devices Management",
    nav: {
      dashboard: "Dashboard",
      devices: "Devices",
      addDevice: "Add Device",
      alerts: "Alerts",
    },
    dashboard: {
      title: "Dashboard",
      subtitle: "Real-time overview of all hospital medical devices",
      totalDevices: "Total Devices",
      available: "Available",
      inUse: "In Use",
      maintenance: "Maintenance",
      broken: "Broken",
      criticalAlerts: "Critical Alerts",
      avgHealth: "Avg. Health Score",
      recentAlerts: "Recent Alerts",
      deviceStatus: "Device Status Distribution",
      riskOverview: "Risk Overview",
      noAlerts: "No alerts at the moment",
      viewAll: "View all",
    },
    devices: {
      title: "Devices",
      subtitle: "All medical devices across departments",
      search: "Search devices...",
      filterStatus: "Filter by status",
      filterDept: "Filter by department",
      all: "All",
      name: "Name",
      type: "Type",
      department: "Department",
      status: "Status",
      health: "Health",
      risk: "Risk",
      actions: "Actions",
      view: "View",
      noDevices: "No devices found",
      addFirst: "Add your first device",
    },
    addDevice: {
      title: "Add New Device",
      subtitle: "Register a new medical device in the system",
      name: "Device Name",
      type: "Device Type",
      department: "Department",
      manufacturer: "Manufacturer",
      serial: "Serial Number",
      submit: "Add Device",
      cancel: "Cancel",
      success: "Device added successfully",
      error: "Failed to add device",
    },
    deviceDetail: {
      back: "Back to devices",
      info: "Device Information",
      aiInsights: "AI Insights",
      riskScore: "Risk Score",
      healthScore: "Health Score",
      recommendation: "Recommendation",
      lastAnalysis: "Last analyzed",
      runAnalysis: "Run AI Analysis",
      analyzing: "Analyzing...",
      usageOverTime: "Usage Over Time (hours)",
      tempOverTime: "Temperature Over Time (°C)",
      timeline: "Timeline",
      maintenance: "Maintenance",
      history: "Usage History",
      alerts: "Alerts",
      manufacturer: "Manufacturer",
      serial: "Serial",
      installed: "Installed",
      noData: "No data available",
    },
    status: {
      available: "Available",
      in_use: "In Use",
      maintenance: "Maintenance",
      broken: "Broken",
    },
    risk: {
      safe: "Safe",
      warning: "Warning",
      critical: "Critical",
    },
    severity: {
      info: "Info",
      warning: "Warning",
      critical: "Critical",
    },
    common: {
      loading: "Loading...",
      language: "العربية",
    },
  },
  ar: {
    appName: "سمارت ميد تراك",
    appTagline: "إدارة الأجهزة الطبية بالذكاء الاصطناعي",
    nav: {
      dashboard: "لوحة التحكم",
      devices: "الأجهزة",
      addDevice: "إضافة جهاز",
      alerts: "التنبيهات",
    },
    dashboard: {
      title: "لوحة التحكم",
      subtitle: "نظرة عامة لحظية على كل أجهزة المستشفى",
      totalDevices: "إجمالي الأجهزة",
      available: "متاحة",
      inUse: "قيد الاستخدام",
      maintenance: "صيانة",
      broken: "معطلة",
      criticalAlerts: "تنبيهات حرجة",
      avgHealth: "متوسط الصحة",
      recentAlerts: "آخر التنبيهات",
      deviceStatus: "توزيع حالات الأجهزة",
      riskOverview: "نظرة على المخاطر",
      noAlerts: "لا توجد تنبيهات حالياً",
      viewAll: "عرض الكل",
    },
    devices: {
      title: "الأجهزة",
      subtitle: "جميع الأجهزة الطبية في كل الأقسام",
      search: "ابحث عن جهاز...",
      filterStatus: "تصفية بالحالة",
      filterDept: "تصفية بالقسم",
      all: "الكل",
      name: "الاسم",
      type: "النوع",
      department: "القسم",
      status: "الحالة",
      health: "الصحة",
      risk: "الخطر",
      actions: "الإجراءات",
      view: "عرض",
      noDevices: "لم يتم العثور على أجهزة",
      addFirst: "أضف أول جهاز",
    },
    addDevice: {
      title: "إضافة جهاز جديد",
      subtitle: "تسجيل جهاز طبي جديد في النظام",
      name: "اسم الجهاز",
      type: "نوع الجهاز",
      department: "القسم",
      manufacturer: "الشركة المصنعة",
      serial: "الرقم التسلسلي",
      submit: "إضافة الجهاز",
      cancel: "إلغاء",
      success: "تمت إضافة الجهاز بنجاح",
      error: "فشل في إضافة الجهاز",
    },
    deviceDetail: {
      back: "العودة للأجهزة",
      info: "معلومات الجهاز",
      aiInsights: "تحليلات الذكاء الاصطناعي",
      riskScore: "نسبة الخطر",
      healthScore: "نسبة الصحة",
      recommendation: "التوصية",
      lastAnalysis: "آخر تحليل",
      runAnalysis: "تشغيل التحليل الذكي",
      analyzing: "جاري التحليل...",
      usageOverTime: "الاستخدام عبر الزمن (ساعات)",
      tempOverTime: "الحرارة عبر الزمن (°م)",
      timeline: "الخط الزمني",
      maintenance: "الصيانة",
      history: "سجل الاستخدام",
      alerts: "التنبيهات",
      manufacturer: "الشركة المصنعة",
      serial: "الرقم التسلسلي",
      installed: "تاريخ التركيب",
      noData: "لا توجد بيانات",
    },
    status: {
      available: "متاح",
      in_use: "قيد الاستخدام",
      maintenance: "صيانة",
      broken: "معطل",
    },
    risk: {
      safe: "آمن",
      warning: "تحذير",
      critical: "حرج",
    },
    severity: {
      info: "معلومة",
      warning: "تحذير",
      critical: "حرج",
    },
    common: {
      loading: "جاري التحميل...",
      language: "English",
    },
  },
};

type Translations = typeof translations.en;

interface I18nContextType {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Translations;
  dir: "ltr" | "rtl";
}

const I18nContext = createContext<I18nContextType | null>(null);

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem("smt-lang") as Lang | null;
    return saved ?? "ar";
  });

  const dir = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    localStorage.setItem("smt-lang", lang);
  }, [lang, dir]);

  const setLang = (l: Lang) => setLangState(l);

  return (
    <I18nContext.Provider value={{ lang, setLang, t: translations[lang], dir }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
};
