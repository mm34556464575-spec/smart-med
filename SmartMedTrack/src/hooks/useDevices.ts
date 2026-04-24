import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

export const useDevices = () =>
  useQuery({
    queryKey: ["devices"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("devices")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

export const useDevice = (id: string | undefined) =>
  useQuery({
    queryKey: ["device", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase.from("devices").select("*").eq("id", id!).single();
      if (error) throw error;
      return data;
    },
  });

export const useDeviceHistory = (id: string | undefined) =>
  useQuery({
    queryKey: ["device-history", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("device_history")
        .select("*")
        .eq("device_id", id!)
        .order("recorded_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

export const useDeviceMaintenance = (id: string | undefined) =>
  useQuery({
    queryKey: ["device-maintenance", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("maintenance")
        .select("*")
        .eq("device_id", id!)
        .order("performed_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

export const useDeviceAlerts = (id: string | undefined) =>
  useQuery({
    queryKey: ["device-alerts", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("alerts")
        .select("*")
        .eq("device_id", id!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

export const useAllAlerts = () =>
  useQuery({
    queryKey: ["alerts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("alerts")
        .select("*, devices(name, type, department)")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
  });
