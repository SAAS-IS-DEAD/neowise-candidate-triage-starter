import { expect, test } from "@playwright/test";

test("менеджер получает черновик, затем отправляет заявку на ручную обработку", async ({ page }) => {
  await page.goto("/");
  const input = page.getByLabel("Текст заявки");
  const submit = page.getByRole("button", { name: "Разобрать заявку" });
  const result = page.locator("#result");

  await input.fill("Когда доставка?");
  await submit.click();
  await expect(result).toBeVisible();
  await expect(result).toContainText("Тема: Доставка");
  const draft = "Спасибо за обращение. Уточним детали заявки.";
  await expect(result).toContainText(draft);

  await input.fill("[error]");
  await submit.click();
  await expect(result).toContainText("Обработайте заявку вручную");
  await expect(result).not.toContainText(draft);
});

test("при пустом вводе форма просит ввести текст заявки", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Разобрать заявку" }).click();
  await expect(page.getByText("Введите текст заявки.")).toBeVisible();
});
