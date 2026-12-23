export default {
  id: "aihubmix",
  priority: 14,
  hasFree: true,
  alias: "aihubmix",
  display: {
    name: "AIHubMix",
    icon: "hub",
    color: "#6366F1",
    textIcon: "AH",
    website: "https://aihubmix.com/models/free",
    notice: {
      text: "AIHubMix Free (https://aihubmix.com/v1) — 45+ modelos gratuitos sincronizados automaticamente.",
      apiKeyUrl: "https://aihubmix.com/token",
    },
  },
  category: "freeTier",
  authType: "apikey",
  authModes: ["apikey"],
  transport: {
    baseUrl: "https://aihubmix.com/v1/chat/completions",
    validateUrl: "https://aihubmix.com/v1/models",
    timeoutMs: 90000,
  },
  models: [
    { id: "glm-5.3-free", name: "GLM 5.3 (Free)" },
    { id: "nemotron-3.5-super-vl-free", name: "Nemotron 3.5 Super VL (Free)" },
    { id: "intellect-4-free", name: "Intellect 4 (Free)" },
    { id: "glm-latest-free", name: "GLM Latest (Free)" },
  ],
  serviceKinds: ["llm"],
  modelsFetcher: { url: "https://aihubmix.com/v1/models", type: "openai" },
  passthroughModels: true,
};
