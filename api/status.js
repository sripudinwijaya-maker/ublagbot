import { errorResponse, providerRequest, send, validateApiKey, validateProvider } from "./_shared.js";

const TERMINAL = new Set(["completed", "failed", "stopped", "cancelled", "canceled"]);

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  try {
    const provider = validateProvider(req.body?.provider);
    const apiKey = validateApiKey(req.body?.apiKey);
    const { jobId } = req.body || {};
    if (typeof jobId !== "string" || !/^[0-9a-f-]{36}$/i.test(jobId)) {
      return send(res, 400, { error: "Job ID Server A tidak valid." });
    }
    const job = await providerRequest(provider, apiKey, `/v1/jobs/${encodeURIComponent(jobId)}`);
    const status = String(job.status || "unknown").toLowerCase();
    if (status === "input_required") {
      return send(res, 200, { ok: true, terminal: false, inputRequired: true, status, inputQuestion: job.input_question || "Server meminta input. Masukkan kode verifikasi untuk melanjutkan." });
    }
    if (!TERMINAL.has(status)) return send(res, 200, { ok: true, terminal: false, status });
    const output = job.result?.final_result ?? job.result?.structured_output ?? job.result?.answer ?? null;
    const error = status === "completed" ? null : (job.error?.message || job.error || job.error_message || job.error_code || `Job ${status} di Server A.`);
    return send(res, 200, {
      ok: true,
      terminal: true,
      status: status === "completed" ? "success" : "failed",
      output: typeof output === "string" ? output : output == null ? "" : JSON.stringify(output, null, 2),
      error: typeof error === "string" ? error : JSON.stringify(error),
      rawStatus: status,
      steps: job.step_count ?? job.result?.steps_taken ?? null,
      finishedAt: job.completedAt || job.completed_at || new Date().toISOString()
    });
  } catch (error) {
    return errorResponse(res, error);
  }
}
