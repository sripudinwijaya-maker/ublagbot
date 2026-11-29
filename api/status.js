import { browsaRequest, errorResponse, send, validateApiKey } from "./_shared.js";

const TERMINAL = new Set(["completed", "failed"]);

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  try {
    const apiKey = validateApiKey(req.body?.apiKey);
    const { jobId } = req.body || {};
    if (typeof jobId !== "string" || !/^[0-9a-f-]{36}$/i.test(jobId)) {
      return send(res, 400, { error: "Job ID Browsa tidak valid." });
    }
    const job = await browsaRequest(apiKey, `/v1/jobs/${encodeURIComponent(jobId)}`);
    const status = String(job.status || "unknown").toLowerCase();
    const liveUrl = job.live_url || job.liveUrl || null;
    if (!TERMINAL.has(status)) {
      return send(res, 200, { ok: true, terminal: false, status, liveUrl });
    }
    const output = job.result?.final_result ?? job.result?.structured_output ?? job.result?.answer ?? null;
    const error = status === "failed" ? (job.error_message || job.error || job.error_code || "Job gagal di Browsa.") : null;
    return send(res, 200, {
      ok: true,
      terminal: true,
      status: status === "completed" ? "success" : "failed",
      output: typeof output === "string" ? output : output == null ? "" : JSON.stringify(output, null, 2),
      error,
      rawStatus: status,
      steps: job.step_count ?? job.result?.steps_taken ?? null,
      liveUrl,
      finishedAt: job.completed_at || new Date().toISOString()
    });
  } catch (error) {
    return errorResponse(res, error);
  }
}
