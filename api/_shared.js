const PROVIDERS = {
  browsa: { base: "https://browsa.io", keyHeader: "X-API-Key" },
  hyperbrowser: { base: "https://api.hyperbrowser.ai", keyHeader: "x-api-key" }
};

export function send(res, status, data) {
  res.status(status);
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  return res.json(data);
}

export function validateProvider(value) {
  const provider = value || "browsa";
  if (!Object.hasOwn(PROVIDERS, provider)) throw new Error("Server provider tidak dikenal.");
  return provider;
}

export function validateApiKey(apiKey, provider = "browsa") {
  if (typeof apiKey !== "string" || !apiKey.trim() || apiKey.length > 500 || /\s/.test(apiKey)) {
    throw new Error("API key tidak valid.");
  }
  const key = apiKey.trim();
  if (provider === "browsa" && !/^agt_live_[a-f0-9]{24}$/i.test(key)) {
    throw new Error("Browsa API key tidak valid. Key harus berformat agt_live_ diikuti 24 karakter hex.");
  }
  return key;
}

export function validateTask(body, provider = "browsa") {
  if (!body || typeof body.task !== "string" || !body.task.trim() || body.task.length > 12000) {
    throw new Error("Prompt wajib diisi (maksimal 12.000 karakter).");
  }
  const maxSteps = provider === "hyperbrowser" ? 50 : Number(body.maxSteps ?? 20);
  if (!Number.isInteger(maxSteps) || maxSteps < 1 || maxSteps > 100) {
    throw new Error("Max steps harus antara 1–100.");
  }
  const defaultModel = provider === "hyperbrowser" ? "gpt-6.1-terra" : "browsa-fast";
  const model = provider === "hyperbrowser" ? "gpt-6.1-terra" : typeof body.llm === "string" ? body.llm.trim() : defaultModel;
  if (!model || model.length > 160) throw new Error("Model tidak valid.");
  const allowedReasoning = ["low", "medium", "high"];
  const reasoning = provider === "browsa" && allowedReasoning.includes(body.reasoning) ? body.reasoning : undefined;
  return { task: body.task.trim(), maxSteps, model, reasoning };
}

export async function providerRequest(provider, apiKey, path, options = {}) {
  const config = PROVIDERS[provider];
  const response = await fetch(`${config.base}${path}`, {
    ...options,
    headers: {
      [config.keyHeader]: apiKey,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    }
  });
  let payload = {};
  try { payload = await response.json(); } catch {}
  if (!response.ok) {
    const message = payload.error || payload.message || `Server API error (HTTP ${response.status})`;
    const error = new Error(String(message).slice(0, 1000));
    error.status = response.status;
    error.requestId = response.headers.get("x-request-id");
    throw error;
  }
  return payload;
}

export function errorResponse(res, error) {
  const status = Number.isInteger(error?.status) && error.status >= 400 && error.status <= 599 ? error.status : 400;
  return send(res, status, {
    error: String(error?.message || error).slice(0, 1200),
    ...(error?.requestId ? { requestId: error.requestId } : {})
  });
}
