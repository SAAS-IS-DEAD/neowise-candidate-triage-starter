import { classify } from "./mock-ai.mjs";

const topics = new Set(["delivery", "pricing", "other"]);
const manualReview = { status: "manual_review", topic: null, draft: null };

/** @param {string} text */
export async function triage(text) {
  try {
    const raw = await classify(text, { signal: AbortSignal.timeout(300) });
    const { topic, draft } = JSON.parse(raw);
    if (topics.has(topic) && typeof draft === "string" && draft.trim()) {
      return { status: "ready", topic, draft: draft.trim() };
    }
  } catch {
    // Provider failures and malformed output both require a human response.
  }
  return manualReview;
}
