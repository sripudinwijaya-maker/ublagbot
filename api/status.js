import { errorResponse, providerRequest, send, validateApiKey, validateProvider } from "./_shared.js";

const TERMINAL = new Set(["completed", "failed", "stopped", "cancelled", "canceled"]);

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  try {
    const provider = validateProvider(req.body?.provider);
    const apiKey = validateApiKey(req.body?.apiKey, provider);
    const { jobId } = req.body || {};
    if (typeof jobId !== "string" || !jobId.trim() || jobId.length > 300 || /[/?#]/.test(jobId)) {
      return send(res, 400, { error: "Job ID tidak valid." });
    }
    if (provider === "browsa" && !/^[0-9a-f-]{36}$/i.test(jobId)) {
      return send(res, 400, { error: "Job ID Browsa tidak valid." });
    }
    const path = provider === "hyperbrowser"
      ? `/api/task/browser-use/${encodeURIComponent(jobId)}`
      : `/v1/jobs/${encodeURIComponent(jobId)}`;
    const job = await providerRequest(provider, apiKey, path);
    const status = String(job.status || "unknown").toLowerCase();
    const liveUrl = job.liveUrl || job.live_url || null;
    if (!TERMINAL.has(status)) {
      return send(res, 200, { ok: true, terminal: false, status, liveUrl });
    }
    const output = provider === "hyperbrowser"
      ? (job.data?.finalResult ?? job.finalResult ?? null)
      : (job.result?.final_result ?? job.result?.structured_output ?? job.result?.answer ?? null);
    const error = status === "completed" ? null : (job.error?.message || job.error || job.error_message || job.error_code || `Job ${status} di ${provider}.`);
    return send(res, 200, {
      ok: true,
      terminal: true,
      status: status === "completed" ? "success" : "failed",
      output: typeof output === "string" ? output : output == null ? "" : JSON.stringify(output, null, 2),
      error: typeof error === "string" ? error : JSON.stringify(error),
      rawStatus: status,
      steps: job.data?.steps?.length ?? job.step_count ?? job.result?.steps_taken ?? null,
      liveUrl,
      finishedAt: job.completedAt || job.completed_at || new Date().toISOString()
    });
  } catch (error) {
    return errorResponse(res, error);
  }
}
