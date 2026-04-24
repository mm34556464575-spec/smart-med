// SmartMedTrack — AI device risk analysis edge function.
// Uses Lovable AI gateway with structured tool-calling output.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface AnalyzeRequest {
  device_id: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { device_id }: AnalyzeRequest = await req.json();
    if (!device_id || typeof device_id !== "string") {
      return new Response(JSON.stringify({ error: "device_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "AI not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

    // Fetch device + history + maintenance
    const [{ data: device }, { data: history }, { data: maintenance }] = await Promise.all([
      supabase.from("devices").select("*").eq("id", device_id).single(),
      supabase.from("device_history").select("*").eq("device_id", device_id).order("recorded_at", { ascending: false }).limit(30),
      supabase.from("maintenance").select("*").eq("device_id", device_id).order("performed_at", { ascending: false }).limit(5),
    ]);

    if (!device) {
      return new Response(JSON.stringify({ error: "Device not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Aggregate stats for the AI
    const totalUsage = (history ?? []).reduce((s, h) => s + (Number(h.usage_hours) || 0), 0);
    const avgTemp = history && history.length
      ? (history.reduce((s, h) => s + (Number(h.temperature) || 0), 0) / history.length).toFixed(1)
      : "N/A";
    const faultCount = (history ?? []).filter((h) => h.fault_type).length;
    const lastMaintenance = maintenance?.[0]?.performed_at ?? "never";

    const summary = `
Device: ${device.name} (${device.type})
Department: ${device.department}
Manufacturer: ${device.manufacturer ?? "Unknown"}
Current status: ${device.status}
Current health score: ${device.health_score}%

Usage stats (last 30 records):
- Total usage hours: ${totalUsage.toFixed(1)}
- Average temperature: ${avgTemp}°C
- Fault events recorded: ${faultCount}
- Last maintenance: ${lastMaintenance}
- Records analyzed: ${history?.length ?? 0}
`.trim();

    // Call Lovable AI with tool-calling for structured output
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content:
              "You are a medical-device reliability engineer. Analyze device telemetry and predict failure risk. Be concise, factual, and clinically appropriate. Return only a tool call.",
          },
          { role: "user", content: `Analyze this medical device and predict its failure risk:\n\n${summary}` },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "submit_risk_analysis",
              description: "Return a structured risk analysis for the device.",
              parameters: {
                type: "object",
                properties: {
                  risk_score: {
                    type: "integer",
                    description: "Failure risk percentage from 0 (safe) to 100 (imminent failure).",
                    minimum: 0,
                    maximum: 100,
                  },
                  risk_level: {
                    type: "string",
                    enum: ["safe", "warning", "critical"],
                  },
                  recommendation: {
                    type: "string",
                    description: "Concise actionable recommendation, max 280 chars, single paragraph.",
                  },
                  alert_message: {
                    type: "string",
                    description: "Short alert message if risk is warning or critical, otherwise empty string.",
                  },
                },
                required: ["risk_score", "risk_level", "recommendation", "alert_message"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "submit_risk_analysis" } },
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded, please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResponse.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits in Settings." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errText = await aiResponse.text();
      console.error("AI gateway error:", aiResponse.status, errText);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiJson = await aiResponse.json();
    const toolCall = aiJson?.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) {
      console.error("No tool call returned", JSON.stringify(aiJson));
      return new Response(JSON.stringify({ error: "AI did not return structured output" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const args = JSON.parse(toolCall.function.arguments);
    const riskScore = Math.max(0, Math.min(100, Number(args.risk_score) || 0));
    const riskLevel: "safe" | "warning" | "critical" =
      args.risk_level === "critical" || args.risk_level === "warning" || args.risk_level === "safe"
        ? args.risk_level
        : "safe";
    const recommendation = String(args.recommendation || "").slice(0, 500);
    const alertMessage = String(args.alert_message || "").slice(0, 300);

    // Update device
    const newHealth = Math.max(0, Math.min(100, 100 - Math.round(riskScore * 0.6)));
    await supabase
      .from("devices")
      .update({
        risk_score: riskScore,
        risk_level: riskLevel,
        ai_recommendation: recommendation,
        health_score: newHealth,
        last_ai_analysis: new Date().toISOString(),
      })
      .eq("id", device_id);

    // Create alert if needed
    if (alertMessage && (riskLevel === "warning" || riskLevel === "critical")) {
      await supabase.from("alerts").insert({
        device_id,
        message: alertMessage,
        severity: riskLevel,
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        risk_score: riskScore,
        risk_level: riskLevel,
        recommendation,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("analyze-device error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
