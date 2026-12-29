import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const out = "../screenshots/ceo-chat";
await mkdir(out, { recursive: true });
const b = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
const errors = [];
const originalFrontend = (
  await (await fetch("http://127.0.0.1:3001/api/agents")).json()
).agents.find((a) => a.id === "frontend");
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 960 } });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://127.0.0.1:5173/");
  await p
    .getByRole("heading", { name: "Bắt đầu từ mục tiêu của bạn." })
    .waitFor();
  const nav = p.getByRole("navigation", { name: "Các trang" });
  assert.equal(await nav.locator(".active").count(), 1);
  assert.equal(
    await nav.locator('[aria-current="page"]').getAttribute("href"),
    "/",
  );
  await p.screenshot({ path: out + "/desktop.png", fullPage: true });
  await p.getByRole("button", { name: "Chỉ trao đổi", exact: true }).click();
  await p.getByRole("button", { name: "Lập kế hoạch dự án" }).click();
  const input = p.getByRole("textbox", { name: "Tin nhắn cho CEO" });
  assert((await input.inputValue()).includes("lập kế hoạch"));
  await input.fill("Kế hoạch thử nghiệm\nDòng thứ hai");
  await input.press("Enter");
  assert.equal(await p.locator(".chat-message").count(), 1);
  assert(
    await p.locator(".chat-message").evaluate((e) => {
      const bubble = e.querySelector("p").getBoundingClientRect();
      const row = e.getBoundingClientRect();
      return Math.abs(bubble.right - row.right) < 2;
    }),
  );
  await p.getByText("Gửi chưa thành công", { exact: true }).waitFor();
  assert(await p.getByRole("button", { name: "Thử gửi lại" }).isVisible());
  // Provider replies are controlled fixtures; no external AI calls or costs.
  let chatCalls = 0;
  const payloads = [];
  await p.route("**/api/chat", async (route) => {
    chatCalls++;
    payloads.push(route.request().postDataJSON());
    await new Promise((resolve) => setTimeout(resolve, 250));
    await route.fulfill({
      json: {
        reply: {
          text: "Kế hoạch triển khai\n1. Làm rõ yêu cầu và phạm vi.\n2. Tech Lead phân chia nhiệm vụ.\n3. Frontend và Backend triển khai; QA kiểm tra chất lượng.",
          model: "test-model",
        },
        consultations: payloads.at(-1).teamIds.map((id) => ({
          agentId: id,
          name: id === "frontend" ? "Frontend Agent" : id,
          model: "test-model",
          text: "Chia giao diện thành các component và kiểm tra trên thiết bị di động.",
        })),
      },
    });
  });
  await p.getByRole("button", { name: "Thử gửi lại" }).click();
  await p.locator(".is-assistant").waitFor();
  assert.equal(await p.locator(".chat-message").count(), 2);
  assert.equal(chatCalls, 1);
  await p.reload();
  assert.equal(await p.locator(".chat-message").count(), 2);
  await p.screenshot({ path: out + "/conversation.png", fullPage: true });
  await p.locator(".chat-team summary").click();
  await p
    .getByRole("checkbox", { name: "Frontend Agent", exact: true })
    .check();
  await input.fill("Lập kế hoạch giao diện");
  await input.press("Enter");
  await p.waitForFunction(
    () => document.querySelectorAll(".is-assistant").length === 2,
  );
  assert.deepEqual(payloads.at(-1).teamIds, ["frontend"]);
  assert.equal(payloads.at(-1).messages.length, 3);
  await p.locator(".chat-consultations summary").click();
  await p.screenshot({ path: out + "/team.png", fullPage: true });
  await p
    .getByRole("button", { name: "Cấu hình Frontend Agent", exact: true })
    .click();
  const dialog = p.getByRole("dialog");
  const originalModel = await dialog
    .getByRole("textbox", { name: "Model AI", exact: true })
    .inputValue();
  await dialog
    .getByRole("textbox", { name: "Model AI", exact: true })
    .fill(originalModel + "-verification");
  await dialog.getByRole("button", { name: "Lưu cấu hình AI" }).click();
  await dialog.getByRole("status").waitFor();
  assert(
    (
      await (await p.request.get("http://127.0.0.1:5173/api/agents")).json()
    ).agents
      .find((a) => a.id === "frontend")
      .model.endsWith("-verification"),
  );
  // Restore the user's configuration immediately after checking the real write path.
  await dialog
    .getByRole("textbox", { name: "Model AI", exact: true })
    .fill(originalModel);
  await dialog.getByRole("button", { name: "Lưu cấu hình AI" }).click();
  await dialog.getByRole("status").waitFor();
  await p.screenshot({ path: out + "/configuration.png", fullPage: true });
  await dialog.getByRole("button", { name: "Đóng cửa sổ" }).click();
  await p.locator(".chat-team summary").click();
  await input.fill("Bản nháp cũ");
  await p.locator(".chat-new").click();
  await input.fill("Bản nháp mới");
  await p.getByRole("button", { name: /Kế hoạch thử nghiệm/ }).click();
  assert.equal(await input.inputValue(), "Bản nháp cũ");
  for (const [href, label] of [
    ["/van-phong", "Văn phòng Agent"],
    ["/agents", "Danh sách Agent"],
    ["/", "Home"],
  ]) {
    await nav.getByRole("link", { name: label, exact: true }).click();
    await p.waitForURL("**" + href);
    await nav.locator(`[href="${href}"][aria-current="page"]`).waitFor();
    assert.equal(await nav.locator(".active").count(), 1);
    assert.equal(
      await nav.locator('[aria-current="page"]').getAttribute("href"),
      href,
    );
    if (href !== "/")
      assert.equal(
        await p
          .getByRole("button", {
            name: /Giao nhiệm vụ Demo|Chạy một nhiệm vụ Demo|Nhiệm vụ Demo/,
          })
          .count(),
        0,
      );
    if (href === "/agents")
      assert.equal(await p.locator("tbody tr").count(), 8);
  }
  await p.goBack();
  await nav.locator('[href="/agents"][aria-current="page"]').waitFor();
  assert.equal(
    await nav.locator('[aria-current="page"]').getAttribute("href"),
    "/agents",
  );
  await p.goForward();
  await nav.locator('[href="/"][aria-current="page"]').waitFor();
  assert.equal(
    await nav.locator('[aria-current="page"]').getAttribute("href"),
    "/",
  );
  for (const width of [1024, 768, 375, 320]) {
    await p.setViewportSize({ width, height: 844 });
    await p.waitForTimeout(200);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "Overflow " + width,
    );
    assert(await input.isVisible());
    await p.screenshot({ path: out + "/" + width + ".png", fullPage: true });
  }
  await p.getByRole("button", { name: "Mở lịch sử" }).click();
  assert(await p.locator(".chat-new").isVisible());
  await p.getByRole("button", { name: "Đóng lịch sử" }).click();
  assert.equal(errors.length, 0, errors.join("\n"));
  await writeFile(
    out + "/verification.json",
    JSON.stringify(
      {
        status: "PASS",
        activeNavigation: true,
        backForward: true,
        persistence: true,
        separateDrafts: true,
        noDemoButtons: true,
        offlineErrorsAndRetry: true,
        providerReplies: "controlled browser fixtures; no live provider key",
        assistantPersistence: true,
        specialistSelection: true,
        realConfigSaveAndRestore: true,
        widths: [1440, 1024, 768, 375, 320],
        errors,
      },
      null,
      2,
    ),
  );
  console.log(
    "PASS CEO chat, errors/retry, specialist consultation, configuration, navigation, persistence, mobile",
  );
} finally {
  const restored = await fetch("http://127.0.0.1:3001/api/agents/frontend", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(originalFrontend),
  });
  assert(restored.ok, "Restore original Frontend configuration");
  await b.close();
}
