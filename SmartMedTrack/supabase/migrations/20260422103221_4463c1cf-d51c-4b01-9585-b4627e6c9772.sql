
-- Enums
CREATE TYPE public.device_status AS ENUM ('available', 'in_use', 'maintenance', 'broken');
CREATE TYPE public.alert_severity AS ENUM ('info', 'warning', 'critical');
CREATE TYPE public.risk_level AS ENUM ('safe', 'warning', 'critical');

-- Devices
CREATE TABLE public.devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  department TEXT NOT NULL,
  manufacturer TEXT,
  serial_number TEXT,
  status public.device_status NOT NULL DEFAULT 'available',
  health_score INTEGER NOT NULL DEFAULT 100 CHECK (health_score BETWEEN 0 AND 100),
  risk_score INTEGER DEFAULT 0 CHECK (risk_score BETWEEN 0 AND 100),
  risk_level public.risk_level DEFAULT 'safe',
  ai_recommendation TEXT,
  last_ai_analysis TIMESTAMPTZ,
  installed_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Device history (usage / readings)
CREATE TABLE public.device_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  usage_hours NUMERIC(10,2) DEFAULT 0,
  temperature NUMERIC(5,2),
  fault_type TEXT,
  notes TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Maintenance log
CREATE TABLE public.maintenance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  maintenance_type TEXT NOT NULL,
  technician TEXT,
  notes TEXT,
  performed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Alerts
CREATE TABLE public.alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  severity public.alert_severity NOT NULL DEFAULT 'info',
  acknowledged BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_device_history_device ON public.device_history(device_id, recorded_at DESC);
CREATE INDEX idx_maintenance_device ON public.maintenance(device_id, performed_at DESC);
CREATE INDEX idx_alerts_device ON public.alerts(device_id, created_at DESC);
CREATE INDEX idx_devices_status ON public.devices(status);

-- Updated at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER devices_updated_at BEFORE UPDATE ON public.devices
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- RLS (open for v1 demo - public access)
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read devices" ON public.devices FOR SELECT USING (true);
CREATE POLICY "public write devices" ON public.devices FOR INSERT WITH CHECK (true);
CREATE POLICY "public update devices" ON public.devices FOR UPDATE USING (true);
CREATE POLICY "public delete devices" ON public.devices FOR DELETE USING (true);

CREATE POLICY "public read history" ON public.device_history FOR SELECT USING (true);
CREATE POLICY "public write history" ON public.device_history FOR INSERT WITH CHECK (true);

CREATE POLICY "public read maintenance" ON public.maintenance FOR SELECT USING (true);
CREATE POLICY "public write maintenance" ON public.maintenance FOR INSERT WITH CHECK (true);

CREATE POLICY "public read alerts" ON public.alerts FOR SELECT USING (true);
CREATE POLICY "public write alerts" ON public.alerts FOR INSERT WITH CHECK (true);
CREATE POLICY "public update alerts" ON public.alerts FOR UPDATE USING (true);
