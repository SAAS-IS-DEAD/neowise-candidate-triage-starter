import { expect, it, vi } from "vitest";
import { classify } from "../../app/mock-ai.mjs";
import { triage } from "../../app/triage.mjs";

vi.mock("../../app/mock-ai.mjs");

it("передаёт модели сигнал с дедлайном 300 мс", async () => {
  const timeout = vi.spyOn(AbortSignal, "timeout");
  try {
    vi.mocked(classify).mockResolvedValueOnce('{"topic":"other","draft":"Спасибо"}');
    await triage("Заявка");
    expect(timeout).toHaveBeenCalledExactlyOnceWith(300);
    const options = vi.mocked(classify).mock.lastCall?.[1];
    expect(options?.signal).toBe(timeout.mock.results[0].value);
  } finally {
    timeout.mockRestore();
  }
});

it("возвращает проверенные поля и обрезает пробелы черновика", async () => {
  vi.mocked(classify).mockResolvedValueOnce(JSON.stringify({
    topic: "other", draft: "  Спасибо  ", status: "unexpected",
  }));
  expect(await triage("Заявка")).toStrictEqual({
    status: "ready", topic: "other", draft: "Спасибо",
  });
});

it.each(["null", "[]", '{"topic":"other","draft":7}', '{"draft":"Спасибо"}'])(
  "передаёт заявку менеджеру при неожиданной структуре ответа %s", async raw => {
    vi.mocked(classify).mockResolvedValueOnce(raw);
    expect(await triage("Заявка")).toStrictEqual({
      status: "manual_review", topic: null, draft: null,
    });
  },
);
