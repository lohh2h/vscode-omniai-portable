import { NextResponse } from "next/server";
import { getProviderConnections, getComboByName } from "@/lib/localDb";

export const dynamic = "force-dynamic";

const TRACKED = [
  { id: "nvidia", label: "NVIDIA" },
  { id: "openrouter", label: "OpenRouter" },
  { id: "freeai", label: "FreeAI" },
  { id: "aihubmix", label: "AIHubMix" },
  { id: "groq", label: "Groq" },
  { id: "cerebras", label: "Cerebras" },
  { id: "gemini", label: "Gemini" },
];

export async function GET() {
  try {
    const [connections, combo] = await Promise.all([
      getProviderConnections(),
      getComboByName("gratis"),
    ]);

    const modelsCount = combo?.models?.length || 0;
    const providers = TRACKED.map((p) => {
      const conns = (connections || []).filter((c) => c.provider === p.id && c.isActive !== false);
      const connected = conns.length > 0;
      const rateLimited = conns.some((c) => c.rateLimitedUntil && new Date(c.rateLimitedUntil) > new Date());
      const percent = !connected ? 0 : rateLimited ? 25 : 100;
      return {
        id: p.id,
        label: p.label,
        connected,
        rateLimited,
        percent,
        accounts: conns.length,
      };
    });

    const connectedCount = providers.filter((p) => p.connected).length;
    const avgPercent =
      connectedCount > 0
        ? Math.round(
            providers.filter((p) => p.connected).reduce((acc, p) => acc + p.percent, 0) / connectedCount
          )
        : 100;

    return NextResponse.json({
      online: true,
      combo: "gratis",
      modelsCount,
      connectedProviders: connectedCount,
      totalProviders: TRACKED.length,
      overallPercent: avgPercent,
      providers,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json({ online: false, error: err?.message || "err" }, { status: 500 });
  }
}
