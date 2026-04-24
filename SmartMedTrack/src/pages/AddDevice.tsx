import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { z } from "zod";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, PlusCircle } from "lucide-react";

const schema = z.object({
  name: z.string().trim().min(1).max(120),
  type: z.string().trim().min(1).max(80),
  department: z.string().trim().min(1).max(80),
  manufacturer: z.string().trim().max(120).optional(),
  serial_number: z.string().trim().max(80).optional(),
  status: z.enum(["available", "in_use", "maintenance", "broken"]),
});

const AddDevice = () => {
  const { t } = useI18n();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "",
    department: "",
    manufacturer: "",
    serial_number: "",
    status: "available" as const,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.errors[0]?.message ?? "Invalid input");
      return;
    }
    setSubmitting(true);
    const payload = {
      name: parsed.data.name,
      type: parsed.data.type,
      department: parsed.data.department,
      status: parsed.data.status,
      manufacturer: parsed.data.manufacturer || null,
      serial_number: parsed.data.serial_number || null,
    };
    const { data, error } = await supabase.from("devices").insert(payload).select().single();
    setSubmitting(false);
    if (error) {
      toast.error(t.addDevice.error);
      return;
    }
    toast.success(t.addDevice.success);
    qc.invalidateQueries({ queryKey: ["devices"] });
    navigate(`/devices/${data.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
        <ArrowLeft className="h-4 w-4 rtl-flip" />
        {t.deviceDetail.back}
      </Button>

      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="text-2xl text-gradient">{t.addDevice.title}</CardTitle>
          <p className="text-sm text-muted-foreground">{t.addDevice.subtitle}</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t.addDevice.name} *</Label>
              <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={120} required />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">{t.addDevice.type} *</Label>
                <Input id="type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} maxLength={80} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">{t.addDevice.department} *</Label>
                <Input id="department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} maxLength={80} required />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="manufacturer">{t.addDevice.manufacturer}</Label>
                <Input id="manufacturer" value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} maxLength={120} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="serial">{t.addDevice.serial}</Label>
                <Input id="serial" value={form.serial_number} onChange={(e) => setForm({ ...form, serial_number: e.target.value })} maxLength={80} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>{t.devices.status}</Label>
              <Select value={form.status} onValueChange={(v: any) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">{t.status.available}</SelectItem>
                  <SelectItem value="in_use">{t.status.in_use}</SelectItem>
                  <SelectItem value="maintenance">{t.status.maintenance}</SelectItem>
                  <SelectItem value="broken">{t.status.broken}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={submitting} className="gradient-primary text-white shadow-md hover:shadow-glow flex-1">
                <PlusCircle className="h-4 w-4" />
                {submitting ? t.common.loading : t.addDevice.submit}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                {t.addDevice.cancel}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddDevice;
