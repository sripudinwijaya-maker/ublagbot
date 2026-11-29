import { errorResponse, providerRequest, send, validateApiKey, validateProvider, validateTask } from "./_shared.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  try {
    const provider = validateProvider(req.body?.provider);
    const apiKey = validateApiKey(req.body?.apiKey, provider);
    const input = validateTask(req.body, provider);
    let started;
    if (provider === "hyperbrowser") {
      started = await providerRequest(provider, apiKey, "/api/task/cua", {
        method: "POST",
        body: JSON.stringify({ task: input.task, llm: "gpt-6.1-terra", maxSteps: input.maxSteps, useComputerAction: true })
      });
    } else {
      const task = { task: input.task, llm: input.model, max_steps: input.maxSteps };
      if (input.reasoning) task.reasoning = input.reasoning;
      started = await providerRequest(provider, apiKey, "/v1/tasks", {
        method: "POST",
        headers: { "Idempotency-Key": crypto.randomUUID() },
        body: JSON.stringify(task)
      });
    }
    const jobId = started.jobId || started.job_id || started.id;
    if (typeof jobId !== "string" || !jobId) {
      return send(res, 502, { error: `${provider} tidak mengembalikan job ID.`, details: started });
    }
    return send(res, 200, {
      ok: true,
      provider,
      jobId,
      liveUrl: started.liveUrl || started.live_url || null,
      status: started.status || "queued",
      startedAt: new Date().toISOString()
    });
  } catch (error) {
    return errorResponse(res, error);
  }
}
