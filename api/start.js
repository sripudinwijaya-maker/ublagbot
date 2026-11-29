import { browsaRequest, errorResponse, send, validateApiKey, validateTask } from "./_shared.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  try {
    const apiKey = validateApiKey(req.body?.apiKey);
    const input = validateTask(req.body);
    const task = {
      task: input.task,
      llm: input.model,
      max_steps: input.maxSteps
    };
    if (input.reasoning) task.reasoning = input.reasoning;

    const started = await browsaRequest(apiKey, "/v1/tasks", {
      method: "POST",
      headers: { "Idempotency-Key": crypto.randomUUID() },
      body: JSON.stringify(task)
    });
    const jobId = started.job_id || started.id;
    if (typeof jobId !== "string" || !jobId) {
      return send(res, 502, { error: "Browsa tidak mengembalikan job_id.", details: started });
    }
    return send(res, 200, {
      ok: true,
      jobId,
      liveUrl: started.live_url || started.liveUrl || null,
      status: started.status || "queued",
      startedAt: new Date().toISOString()
    });
  } catch (error) {
    return errorResponse(res, error);
  }
}
