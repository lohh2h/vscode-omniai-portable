export default {
  id: "freeai",
  priority: 15,
  hasFree: true,
  alias: "freeai",
  display: {
    name: "FreeAI",
    icon: "auto_awesome",
    color: "#10B981",
    textIcon: "FA",
    website: "https://www.freeai.com",
    notice: {
      text: "FreeAI API (https://www.freeai.com/api/v1) — modelo padrão auto/coding:free com detecção automática de novos modelos.",
      apiKeyUrl: "https://www.freeai.com",
    },
  },
  category: "freeTier",
  authType: "apikey",
  authModes: ["apikey"],
  transport: {
    baseUrl: "https://www.freeai.com/api/v1/chat/completions",
    validateUrl: "https://www.freeai.com/api/v1/models",
    timeoutMs: 90000,
  },
  models: [
    { id: "auto/coding:free", name: "Auto Coding (Free)" },
  ],
  serviceKinds: ["llm"],
  modelsFetcher: { url: "https://www.freeai.com/api/v1/models", type: "openai" },
  passthroughModels: true,
};
