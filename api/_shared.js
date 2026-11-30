const PROVIDERS = {
  browsa: { base: "https://browsa.io", keyHeader: "X-API-Key" }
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
  if (provider !== "browsa") throw new Error("Server yang dipilih tidak tersedia.");
  return provider;
}

export function validateApiKey(apiKey) {
  if (typeof apiKey !== "string" || !apiKey.trim() || apiKey.length > 500 || /\s/.test(apiKey)) {
    throw new Error("API key tidak valid.");
  }
  const key = apiKey.trim();
  if (!/^agt_live_[a-f0-9]{24}$/i.test(key)) {
    throw new Error("API key Server A tidak valid. Key harus berformat agt_live_ diikuti 24 karakter hex.");
  }
  return key;
}

export function validateTask(body) {
  if (!body || typeof body.task !== "string" || !body.task.trim() || body.task.length > 12000) {
    throw new Error("Prompt wajib diisi (maksimal 12.000 karakter).");
  }
  const maxSteps = Number(body.maxSteps ?? 20);
  if (!Number.isInteger(maxSteps) || maxSteps < 1 || maxSteps > 100) {
    throw new Error("Max steps harus antara 1–100.");
  }
  const model = typeof body.llm === "string" ? body.llm.trim() : "browsa-fast";
  if (!model || model.length > 160) throw new Error("Model tidak valid.");
  const allowedReasoning = ["low", "medium", "high"];
  const reasoning = allowedReasoning.includes(body.reasoning) ? body.reasoning : undefined;
  return { task: body.task.trim(), maxSteps, model, reasoning };
}

export async function providerRequest(_provider, apiKey, path, options = {}) {
  const response = await fetch(`${PROVIDERS.browsa.base}${path}`, {
    ...options,
    headers: {
      [PROVIDERS.browsa.keyHeader]: apiKey,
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
