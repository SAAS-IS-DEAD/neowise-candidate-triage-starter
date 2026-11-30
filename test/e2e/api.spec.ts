import { expect, test } from "@playwright/test";

const manualReview = { status: "manual_review", topic: null, draft: null };

test.describe("POST /api/triage", () => {
  for (const body of ["{", "null", "{}", '{"text":null}', '{"text":42}', '{"text":""}', '{"text":"   "}']) {
    test(`отклоняет некорректное тело ${body}`, async ({ request }) => {
      const response = await request.post("/api/triage", {
        headers: { "content-type": "application/json" },
        data: body,
      });
      expect(response.status()).toBe(400);
      expect(await response.json()).toStrictEqual({ status: "invalid_input" });
    });
  }

  for (const [text, topic] of [
    ["Когда доставка?", "delivery"],
    ["Какая цена?", "pricing"],
    ["Добрый день", "other"],
  ]) {
    test(`возвращает тему и черновик для «${text}»`, async ({ request }) => {
      const response = await request.post("/api/triage", { data: { text } });
      expect(response.status()).toBe(200);
      expect(await response.json()).toStrictEqual({
        status: "ready", topic, draft: expect.stringMatching(/\S/),
      });
    });
  }

  for (const text of ["[error]", "[bad-json]", "[bad-topic]", "[empty-draft]"]) {
    test(`переводит заявку на ручную обработку при ${text}`, async ({ request }) => {
      const response = await request.post("/api/triage", { data: { text } });
      expect(response.status()).toBe(200);
      expect(await response.json()).toStrictEqual(manualReview);
    });
  }

  test("ограничивает ожидание модели при [timeout]", async ({ request }) => {
    const response = await request.post("/api/triage", {
      data: { text: "[timeout]" },
      timeout: 1_000, // Includes HTTP overhead, below the simulator's 1,200 ms delay.
    });
    expect(response.status()).toBe(200);
    expect(await response.json()).toStrictEqual(manualReview);
  });
});
