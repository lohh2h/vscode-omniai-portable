import { NextResponse } from "next/server";
import { getCombos, createCombo, getComboByName, updateCombo, getProviderConnections } from "@/lib/localDb";
import nvidiaProvider from "../../../../open-sse/providers/registry/nvidia.js";
import freeaiProvider from "../../../../open-sse/providers/registry/freeai.js";
import aihubmixProvider from "../../../../open-sse/providers/registry/aihubmix.js";
import groqProvider from "../../../../open-sse/providers/registry/groq.js";
import cerebrasProvider from "../../../../open-sse/providers/registry/cerebras.js";
import geminiProvider from "../../../../open-sse/providers/registry/gemini.js";

export const dynamic = "force-dynamic";

// Validate combo name: only a-z, A-Z, 0-9, -, _
const VALID_NAME_REGEX = /^[a-zA-Z0-9_.\-]+$/;

// Sincronização automática do combo "gratis" (a cada 30 min)
let lastFreeSyncAt = 0;
let freeSyncPromise = null;
const FREE_SYNC_TTL_MS = 30 * 60 * 1000;

async function fetchJsonSafe(url, timeoutMs = 10000, headers = {}) {
  const res = await fetch(url, {
    headers: { Accept: "application/json", ...headers },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

async function syncFreeComboAuto() {
  const now = Date.now();
  if (now - lastFreeSyncAt < FREE_SYNC_TTL_MS) return;
  if (freeSyncPromise) return freeSyncPromise;

  freeSyncPromise = (async () => {
    try {
      const [nvRes, orRes, faRes, ahRes] = await Promise.allSettled([
        fetchJsonSafe("https://integrate.api.nvidia.com/v1/models"),
        fetchJsonSafe("https://openrouter.ai/api/v1/models"),
        fetchJsonSafe("https://www.freeai.com/api/v1/models"),
        fetchJsonSafe("https://aihubmix.com/v1/models"),
      ]);

      const nvSet = new Set();
      if (nvRes.status === "fulfilled") {
        for (const m of nvRes.value.data || []) {
          if (m.id) nvSet.add(`nvidia/${m.id}`);
        }
      }
      for (const m of nvidiaProvider.models || []) {
        if (m.id && (!m.kind || m.kind === "llm")) {
          nvSet.add(`nvidia/${m.id}`);
        }
      }

      const faSet = new Set();
      for (const m of freeaiProvider.models || []) {
        if (m.id) faSet.add(`freeai/${m.id}`);
      }
      if (faRes.status === "fulfilled") {
        for (const m of faRes.value.data || []) {
          if (m.id) faSet.add(`freeai/${m.id}`);
        }
      }

      const orModels =
        orRes.status === "fulfilled"
          ? (orRes.value.data || [])
              .filter((m) => {
                const isFreeSuffix = typeof m.id === "string" && m.id.endsWith(":free");
                const isZeroPrice =
                  m.pricing &&
                  String(m.pricing.prompt) === "0" &&
                  String(m.pricing.completion) === "0";
                return isFreeSuffix || isZeroPrice;
              })
              .map((m) => `openrouter/${m.id}`)
              .sort()
          : [];

      const ahSet = new Set();
      if (ahRes.status === "fulfilled") {
        for (const m of ahRes.value.data || []) {
          if (m.id && /free/i.test(m.id)) ahSet.add(`aihubmix/${m.id}`);
        }
      }
      for (const m of aihubmixProvider.models || []) {
        if (m.id) ahSet.add(`aihubmix/${m.id}`);
      }

      const connections = await getProviderConnections().catch(() => []);
      const getKey = (prov) =>
        (connections || []).find((c) => c.provider === prov && c.isActive !== false && c.apiKey)?.apiKey || "";

      const extraSet = new Set();
      for (const [prefix, prov] of [
        ["groq", groqProvider],
        ["cerebras", cerebrasProvider],
        ["gemini", geminiProvider],
      ]) {
        for (const m of prov?.models || []) {
          if (m.id && (!m.kind || m.kind === "llm")) {
            extraSet.add(`${prefix}/${m.id}`);
          }
        }
      }

      // Puxa modelos novos ao vivo de Groq, Cerebras e Gemini quando a chave estiver configurada
      const liveExtras = [];
      const groqKey = getKey("groq");
      if (groqKey) {
        liveExtras.push(
          fetchJsonSafe("https://api.groq.com/openai/v1/models", 10000, { Authorization: `Bearer ${groqKey}` })
            .then((d) => (d.data || []).forEach((m) => m.id && !/whisper|guard|tts/i.test(m.id) && extraSet.add(`groq/${m.id}`)))
            .catch(() => {})
        );
      }
      const cerebrasKey = getKey("cerebras");
      if (cerebrasKey) {
        liveExtras.push(
          fetchJsonSafe("https://api.cerebras.ai/v1/models", 10000, { Authorization: `Bearer ${cerebrasKey}` })
            .then((d) => (d.data || []).forEach((m) => m.id && extraSet.add(`cerebras/${m.id}`)))
            .catch(() => {})
        );
      }
      const geminiKey = getKey("gemini");
      if (geminiKey) {
        liveExtras.push(
          fetchJsonSafe(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(geminiKey)}`, 10000)
            .then((d) =>
              (d.models || []).forEach((m) => {
                const id = (m.name || "").replace(/^models\//, "");
                if (id && /flash|pro/i.test(id) && !/embedding|tts|imagen|veo/i.test(id)) {
                  extraSet.add(`gemini/${id}`);
                }
              })
            )
            .catch(() => {})
        );
      }
      if (liveExtras.length > 0) await Promise.allSettled(liveExtras);

      const allModels = [
        ...new Set([
          ...[...faSet].sort(),
          ...[...ahSet].sort(),
          ...[...nvSet].sort(),
          ...orModels,
          ...[...extraSet].sort(),
        ]),
      ];
      if (allModels.length === 0) return;

      const existing = await getComboByName("gratis");
      if (existing) {
        await updateCombo(existing.id, { models: allModels });
      } else {
        await createCombo({ name: "gratis", models: allModels, kind: "llm" });
      }
      lastFreeSyncAt = Date.now();
    } catch (err) {
      console.log("Auto-sync combo gratis falhou:", err?.message || err);
    } finally {
      freeSyncPromise = null;
    }
  })();

  return freeSyncPromise;
}

// GET /api/combos - Get all combos
export async function GET() {
  try {
    await syncFreeComboAuto();
    const combos = await getCombos();
    return NextResponse.json({ combos });
  } catch (error) {
    console.log("Error fetching combos:", error);
    return NextResponse.json({ error: "Failed to fetch combos" }, { status: 500 });
  }
}

// POST /api/combos - Create new combo
export async function POST(request) {
  try {
    const body = await request.json();
    const { name, models, kind } = body;

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    // Validate name format
    if (!VALID_NAME_REGEX.test(name)) {
      return NextResponse.json({ error: "Name can only contain letters, numbers, -, _ and ." }, { status: 400 });
    }

    // Check if name already exists
    const existing = await getComboByName(name);
    if (existing) {
      return NextResponse.json({ error: "Combo name already exists" }, { status: 400 });
    }

    const combo = await createCombo({ name, models: models || [], kind: kind || null });

    return NextResponse.json(combo, { status: 201 });
  } catch (error) {
    console.log("Error creating combo:", error);
    return NextResponse.json({ error: "Failed to create combo" }, { status: 500 });
  }
}
