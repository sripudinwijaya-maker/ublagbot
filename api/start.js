import { errorResponse, providerRequest, send, validateApiKey, validateProvider, validateTask } from "./_shared.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  try {
    const provider = validateProvider(req.body?.provider);
    const apiKey = validateApiKey(req.body?.apiKey);
    const input = validateTask(req.body);
    const keepBrowser = req.body?.keepBrowser === true;
    const task = { task: input.task, llm: input.model, max_steps: input.maxSteps };
    if (keepBrowser) task.keep_browser = true;
    if (input.reasoning) task.reasoning = input.reasoning;
    const started = await providerRequest(provider, apiKey, "/v1/tasks", {
      method: "POST",
      headers: { "Idempotency-Key": crypto.randomUUID() },
      body: JSON.stringify(task)
    });
    const jobId = started.jobId || started.job_id || started.id;
    if (typeof jobId !== "string" || !jobId) {
      return send(res, 502, { error: "Server A tidak mengembalikan job ID.", details: started });
    }
    const sessionId = started.sessionId || started.session_id || null;
    return send(res, 200, { ok: true, provider, jobId, sessionId, status: started.status || "queued", startedAt: new Date().toISOString() });
  } catch (error) {
    return errorResponse(res, error);
  }
}
