import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const output = resolve(
  process.env.OFFICE_TEST_OUTPUT || "../screenshots/office-reference",
);
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({
  viewport: { width: 1344, height: 756 },
  deviceScaleFactor: 1,
});
const errors = [],
  evidence = {};
page.on("pageerror", (e) => errors.push(e.message));
async function read() {
  return page.evaluate(async () => {
    const moduleUrl = performance
      .getEntriesByType("resource")
      .map((e) => e.name)
      .find((s) => s.includes("/src/stores/officeStore.js"));
    const { officeSimulation: sim, officeView: view } = await import(moduleUrl);
    return {
      snapshot: sim.getSnapshot(),
      frames: view.frames,
      zoom: view.camera?.zoom,
      position: view.camera?.position.toArray(),
      quaternion: view.camera?.quaternion.toArray(),
      shadows: view.renderer?.shadowMap.enabled,
      models: sim.agents.map((a) => {
        const m = view.scene?.getObjectByName("agent-" + a.id);
        return {
          id: a.id,
          exists: !!m,
          rotation: m?.rotation.y,
          head: m?.getObjectByName("head")?.rotation.toArray().slice(0, 3),
          elbow: m?.getObjectByName("leftElbow")?.rotation.x,
          screen: (() => {
            if (!m || !view.camera) return null;
            const p = m
                .getObjectByName("head")
                .getWorldPosition(m.position.clone())
                .project(view.camera),
              r = view.renderer.domElement.getBoundingClientRect();
            return {
              x: r.x + ((p.x + 1) * r.width) / 2,
              y: r.y + ((1 - p.y) * r.height) / 2,
            };
          })(),
        };
      }),
    };
  });
}
async function waitFor(test, timeout = 70000) {
  const end = Date.now() + timeout;
  let last;
  while (Date.now() < end) {
    last = await read();
    if (test(last)) return last;
    await page.waitForTimeout(150);
  }
  throw Error("State timeout " + JSON.stringify(last));
}
async function settings(action) {
  await page
    .getByRole("button", { name: "Thiết lập mô phỏng", exact: true })
    .click();
  await action(page.getByRole("dialog"));
  await page.getByRole("button", { name: "Đóng cửa sổ", exact: true }).click();
}
try {
  await page.goto("http://127.0.0.1:5173/van-phong");
  await page.locator("canvas").waitFor();
  await waitFor((r) => r.models.every((a) => a.exists && a.head));
  await settings(async (dialog) => {
    await dialog
      .getByRole("button", { name: "Khởi động lại mô phỏng", exact: true })
      .click();
    await dialog
      .getByRole("checkbox", { name: "Tự động trao đổi theo vai trò" })
      .uncheck();
  });
  const a = await read();
  await page.waitForTimeout(1200);
  const b = await read();
  assert.equal(b.models.length, 8);
  assert(
    b.models.every(
      (m, i) =>
        JSON.stringify(m.head) !== JSON.stringify(a.models[i].head) ||
        m.elbow !== a.models[i].elbow,
    ),
  );
  assert(
    Math.abs(b.models.find((m) => m.id === "ceo").rotation + Math.PI / 2) <
      0.01,
  );
  evidence.ceoFacesIntoRoom = true;
  assert.equal(await page.locator(".office-name-tag").count(), 0);
  assert.equal(await page.locator(".office-agent-tooltip").count(), 0);
  evidence.noPersistentNameplates = true;
  const fixed = await read();
  const rect = await page.locator("canvas").boundingBox();
  await page.mouse.move(
    rect.x + rect.width * 0.75,
    rect.y + rect.height * 0.75,
  );
  await page.mouse.wheel(0, -400);
  await page.waitForTimeout(150);
  await page.mouse.move(rect.x + rect.width * 0.7, rect.y + rect.height * 0.7);
  await page.mouse.down();
  await page.mouse.move(
    rect.x + rect.width * 0.45,
    rect.y + rect.height * 0.6,
    { steps: 10 },
  );
  await page.mouse.up();
  await page.mouse.move(rect.x + rect.width * 0.8, rect.y + rect.height * 0.7);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(
    rect.x + rect.width * 0.6,
    rect.y + rect.height * 0.55,
    { steps: 10 },
  );
  await page.mouse.up({ button: "right" });
  await page.keyboard.press("Escape");
  await page.evaluate(() => {
    const c = document.querySelector("canvas");
    const touch = (x, id) =>
      new Touch({ identifier: id, target: c, clientX: x, clientY: 350 });
    c.dispatchEvent(
      new TouchEvent("touchstart", {
        touches: [touch(350, 1), touch(450, 2)],
        bubbles: true,
      }),
    );
    c.dispatchEvent(
      new TouchEvent("touchmove", {
        touches: [touch(280, 1), touch(520, 2)],
        bubbles: true,
      }),
    );
    c.dispatchEvent(new TouchEvent("touchend", { touches: [], bubbles: true }));
  });
  await page.waitForTimeout(150);
  const afterGestures = await read();
  assert.equal(afterGestures.zoom, fixed.zoom);
  assert.deepEqual(afterGestures.position, fixed.position);
  assert.deepEqual(afterGestures.quaternion, fixed.quaternion);
  evidence.wheelDragRightDragAndPinchDoNotMoveCamera = true;
  assert.equal(
    await page
      .getByRole("toolbar", { name: "Thu phóng văn phòng" })
      .getByRole("button")
      .count(),
    2,
  );
  assert.equal(
    await page
      .getByRole("button", {
        name: /Xoay trái|Xoay phải|Di chuyển góc nhìn|Đặt lại góc nhìn|Mở toàn màn hình|Tập trung vào Agent/,
      })
      .count(),
    0,
  );
  await page.getByRole("button", { name: "Phóng to", exact: true }).click();
  assert((await read()).zoom > fixed.zoom);
  await page.getByRole("button", { name: "Thu nhỏ", exact: true }).click();
  assert(Math.abs((await read()).zoom - fixed.zoom) < 0.001);
  evidence.buttonZoom = true;
  await page.mouse.move(100, 100);
  await page.screenshot({
    path: resolve(output, "desktop.png"),
    fullPage: true,
  });
  const ceo = (await read()).models.find((m) => m.id === "ceo").screen;
  await page.mouse.move(ceo.x, ceo.y);
  await page.getByText("CEO Agent", { exact: true }).first().waitFor();
  assert(await page.locator(".office-agent-tooltip").isVisible());
  await page.mouse.click(ceo.x, ceo.y);
  await page.getByRole("heading", { name: "CEO Agent", exact: true }).waitFor();
  assert.equal((await read()).zoom, fixed.zoom);
  assert.deepEqual((await read()).position, fixed.position);
  assert.equal(
    await page.locator('#agent-destination option[value="qa"]').count(),
    0,
  );
  evidence.hoverPickingAndNoAutoFocus = true;
  await page
    .getByRole("button", { name: "Bỏ chọn Agent", exact: true })
    .click();
  await page.mouse.move(100, 100);
  await page.waitForTimeout(150);
  assert.equal(await page.locator(".office-agent-tooltip").count(), 0);
  await page
    .getByRole("button", { name: "Danh sách Agent", exact: true })
    .click();
  await page.locator("tbody tr").first().waitFor();
  assert.equal(await page.locator("tbody tr").count(), 8);
  await page
    .getByRole("textbox", { name: "Tìm Agent trong văn phòng" })
    .fill("Frontend");
  assert.equal(await page.locator("tbody tr").count(), 1);
  await page
    .getByRole("button", { name: "Chọn Frontend Agent", exact: true })
    .focus();
  await page.keyboard.press("Enter");
  await page
    .getByRole("heading", { name: "Frontend Agent", exact: true })
    .waitFor();
  await page.getByRole("button", { name: "Văn phòng 3D", exact: true }).click();
  await waitFor((r) => r.models.every((m) => m.exists));
  await page
    .getByRole("button", { name: "Tiếp tục mô phỏng", exact: true })
    .click();
  await page
    .getByRole("combobox", { name: "Di chuyển đến" })
    .selectOption("backend");
  await page
    .getByRole("button", { name: "Di chuyển Agent", exact: true })
    .click();
  const firstWalk = await waitFor(
    (r) =>
      r.snapshot.agents.find((a) => a.id === "frontend").stage === "walking",
  );
  await page.waitForTimeout(1000);
  const nextWalk = await read();
  const before = firstWalk.snapshot.agents.find(
      (a) => a.id === "frontend",
    ).position,
    after = nextWalk.snapshot.agents.find((a) => a.id === "frontend").position;
  assert(Math.hypot(before[0] - after[0], before[1] - after[1]) > 0.1);
  evidence.walking = { before, after };
  await page.screenshot({
    path: resolve(output, "walking.png"),
    fullPage: true,
  });
  await waitFor(
    (r) =>
      r.snapshot.agents.find((a) => a.id === "frontend").stage === "visiting",
  );
  await page.getByRole("button", { name: "Tạm dừng", exact: true }).click();
  const paused = await read();
  await page.waitForTimeout(500);
  assert.deepEqual(
    (await read()).snapshot.agents.find((a) => a.id === "frontend").position,
    paused.snapshot.agents.find((a) => a.id === "frontend").position,
  );
  await page.getByRole("button", { name: "Tiếp tục", exact: true }).click();
  await page.getByRole("button", { name: "Về bàn", exact: true }).click();
  await waitFor(
    (r) =>
      r.snapshot.agents.find((a) => a.id === "frontend").stage === "working",
  );
  evidence.businessTripAndReturn = true;
  await page.getByRole("button", { name: "Bỏ chọn Agent" }).click();
  assert.equal(
    await page
      .getByRole("button", {
        name: /Giao nhiệm vụ Demo|Chạy một nhiệm vụ Demo/,
      })
      .count(),
    0,
  );
  evidence.managementOnly = true;
  await page
    .getByRole("button", { name: "Tạm dừng mô phỏng", exact: true })
    .click();
  const t = (await read()).snapshot.time;
  await page.waitForTimeout(200);
  assert.equal((await read()).snapshot.time, t);
  for (const width of [1280, 1920, 1024, 768, 375, 320]) {
    await page.setViewportSize({ width, height: width < 640 ? 844 : 900 });
    await page.waitForTimeout(350);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "Overflow " + width,
    );
    const hud = await page.evaluate(() => {
      const a = document
          .querySelector(".office-camera-tools")
          .getBoundingClientRect(),
        b = document
          .querySelector(".office-scene-label")
          .getBoundingClientRect();
      return a.left >= b.right || a.top >= b.bottom || a.bottom <= b.top;
    });
    assert(hud, "HUD overlap " + width);
    await page.screenshot({
      path: resolve(output, `${width}.png`),
      fullPage: true,
    });
  }
  await page
    .getByRole("combobox", { name: "Chất lượng đồ họa" })
    .selectOption("low");
  await page.waitForTimeout(100);
  assert.equal((await read()).shadows, false);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await waitFor((r) => r.models.every((a) => a.exists));
  assert.equal((await read()).snapshot.running, false);
  evidence.reducedMotion = true;
  await page.evaluate(async () => {
    const { officeView: view } = await import(
      performance
        .getEntriesByType("resource")
        .map((e) => e.name)
        .find((s) => s.includes("/src/stores/officeStore.js"))
    );
    view.renderer.getContext().getExtension("WEBGL_lose_context").loseContext();
  });
  await page
    .getByRole("heading", { name: "Đang dùng chế độ danh sách" })
    .waitFor();
  await page.locator("tbody tr").first().waitFor();
  assert.equal(await page.locator("tbody tr").count(), 8);
  evidence.webglFallback = true;
  assert.equal(errors.length, 0, errors.join("\n"));
  evidence.status = "PASS";
  console.log(
    JSON.stringify({
      status: "PASS",
      camera: "fixed, button zoom only",
      agents: 8,
      managementOnly: true,
      screenshots: output,
    }),
  );
} catch (error) {
  evidence.status = "FAIL";
  evidence.error = error.stack;
  evidence.browserErrors = errors;
  await page
    .screenshot({ path: resolve(output, "failure.png"), fullPage: true })
    .catch(() => {});
  throw error;
} finally {
  await writeFile(
    resolve(output, "verification.json"),
    JSON.stringify(evidence, null, 2),
  );
  await browser.close();
}
