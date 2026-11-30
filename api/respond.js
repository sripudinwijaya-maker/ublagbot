import { errorResponse, providerRequest, send, validateApiKey, validateProvider } from "./_shared.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  try {
    const provider = validateProvider(req.body?.provider);
    const apiKey = validateApiKey(req.body?.apiKey);
    const { jobId, response } = req.body || {};
    if (typeof jobId !== "string" || !/^[0-9a-f-]{36}$/i.test(jobId)) return send(res, 400, { error: "Job ID Server A tidak valid." });
    if (typeof response !== "string" || !response.trim() || response.length > 2000) return send(res, 400, { error: "Kode atau jawaban wajib diisi (maksimal 2.000 karakter)." });
    const result = await providerRequest(provider, apiKey, `/v1/jobs/${encodeURIComponent(jobId)}/respond`, {
      method: "POST",
      body: JSON.stringify({ response: response.trim() })
    });
    return send(res, 200, { ok: true, status: result.status || "running" });
  } catch (error) {
    return errorResponse(res, error);
  }
}
