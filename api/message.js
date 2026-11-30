import { errorResponse, providerRequest, send, validateApiKey, validateProvider } from "./_shared.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  try {
    const provider = validateProvider(req.body?.provider);
    const apiKey = validateApiKey(req.body?.apiKey);
    const { sessionId, response } = req.body || {};
    if (typeof sessionId !== "string" || !/^[0-9a-f-]{36}$/i.test(sessionId)) return send(res, 400, { error: "Session ID Server A tidak valid." });
    if (typeof response !== "string" || !response.trim() || response.length > 2000) return send(res, 400, { error: "Kode verifikasi wajib diisi (maksimal 2.000 karakter)." });
    const task = `The user supplied this Muse.ai verification code: ${response.trim()}. Enter it in the currently open Muse.ai verification form and continue the signup. Do not access any email inbox or use a proxy. If another user input is required, pause and request it through the task input mechanism.`;
    const result = await providerRequest(provider, apiKey, `/v1/sessions/${encodeURIComponent(sessionId)}/messages`, {
      method: "POST",
      headers: { "Idempotency-Key": crypto.randomUUID() },
      body: JSON.stringify({ task, llm: "browsa-smart", max_steps: 20 })
    });
    const jobId = result.jobId || result.job_id || result.id;
    if (typeof jobId !== "string" || !jobId) return send(res, 502, { error: "Server A tidak mengembalikan job ID untuk tindak lanjut." });
    return send(res, 200, { ok: true, jobId, sessionId: result.sessionId || result.session_id || sessionId, status: result.status || "queued" });
  } catch (error) {
    return errorResponse(res, error);
  }
}
