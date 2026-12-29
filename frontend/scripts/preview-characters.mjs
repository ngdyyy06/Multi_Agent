import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const output = resolve("../screenshots/characters-v2");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1600, height: 1000 },
    deviceScaleFactor: 1,
  });
  page.on("pageerror", (e) => console.log("ERROR", e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  await page.goto("http://127.0.0.1:5173/van-phong");
  await page.locator("canvas").waitFor();
  await page.waitForTimeout(2000);
  await page.screenshot({
    path: resolve(output, "office.png"),
    fullPage: true,
  });
  const preview = await page.evaluate(
    async (threeUrl) => {
      const storeUrl = performance
        .getEntriesByType("resource")
        .map((e) => e.name)
        .find((s) => s.includes("/src/stores/officeStore.js"));
      const { officeSimulation: sim, officeView: view } = await import(
        storeUrl
      );
      sim.setRunning(false);
      const THREE = await import(threeUrl);
      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#F7F4EE");
      scene.add(new THREE.HemisphereLight("#fffaf0", "#d7caba", 1.6));
      scene.add(new THREE.AmbientLight("#ffffff", 0.45));
      const key = new THREE.DirectionalLight("#fff7eb", 2.3);
      key.position.set(-3, 6, 5);
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      key.shadow.camera.left = -5;
      key.shadow.camera.right = 5;
      key.shadow.camera.top = 5;
      key.shadow.camera.bottom = -5;
      key.shadow.normalBias = 0.02;
      scene.add(key);
      const fill = new THREE.DirectionalLight("#eaf3ff", 1.2);
      fill.position.set(4, 3, -2);
      scene.add(fill);
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(200, 200),
        new THREE.MeshStandardMaterial({ color: "#f7f4ee", roughness: 1 }),
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.004;
      floor.receiveShadow = true;
      scene.add(floor);
      const ids = ["ceo", "frontend", "backend", "qa"];
      for (let i = 0; i < ids.length; i++) {
        const source = view.scene.getObjectByName("agent-" + ids[i]);
        if (!source) throw Error("Missing avatar " + ids[i]);
        const model = source.clone(true);
        model.position.set((i - 1.5) * 1.38, 0, 0);
        model.rotation.set(0, Math.PI - 0.15, 0);
        // Reset articulation to a neutral standing review pose without changing the live rig.
        for (const node of model.children) {
          if (
            node.type === "Group" &&
            node.children.some((c) => c.name === "leftThigh")
          ) {
            node.position.y = 0.88;
            node.children.forEach((c) => {
              if (c.type === "Group") c.rotation.set(0, 0, 0);
            });
          }
        }
        for (const side of ["left", "right"])
          for (const joint of ["Thigh", "Knee", "Foot", "Arm", "Elbow"]) {
            const n = model.getObjectByName(side + joint);
            if (n)
              n.rotation.set(
                joint === "Elbow" ? 0.15 : joint === "Arm" ? 0.05 : 0,
                0,
                joint === "Arm" ? (side === "left" ? 0.04 : -0.04) : 0,
              );
          }
        model.getObjectByName("head").rotation.set(0, 0, 0);
        scene.add(model);
      }
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
      });
      renderer.setSize(1600, 800);
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      const camera = new THREE.OrthographicCamera(
        -3.0,
        3.0,
        1.5,
        -1.5,
        0.1,
        50,
      );
      camera.position.set(1, 2.35, 9);
      camera.lookAt(0, 1, 0);
      renderer.render(scene, camera);
      const data = renderer.domElement.toDataURL("image/png").split(",")[1];
      const info = renderer.info.render;
      renderer.dispose();
      return { data, info };
    },
    `/@fs/${resolve("../node_modules/three/build/three.module.js").replaceAll("\\", "/")}`,
  );
  await writeFile(
    resolve(output, "lineup.png"),
    Buffer.from(preview.data, "base64"),
  );
  console.log(preview.info);
} finally {
  await browser.close();
}
