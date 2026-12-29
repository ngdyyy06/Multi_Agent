import {
  lstat,
  mkdir,
  open,
  readFile,
  readdir,
  realpath,
} from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { spawn } from "node:child_process";

const blocked = new Set([
  ".git",
  ".ssh",
  ".aws",
  ".azure",
  ".gnupg",
  "node_modules",
  "dist",
  "coverage",
  ".next",
]);
const sensitive = (part) =>
  blocked.has(part.toLowerCase()) ||
  /^\.env($|\.)/i.test(part) ||
  /\.(pem|key|pfx|p12)$/i.test(part);
const inside = (root, path) => {
  const rel = relative(root, path);
  return (
    rel === "" ||
    (rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel))
  );
};

export class Workspace {
  constructor(root, { protectedRoots = [], checkTimeout = 120000 } = {}) {
    this.root = resolve(root);
    this.protectedRoots = protectedRoots.map((path) => resolve(path));
    this.checkTimeout = checkTimeout;
  }
  async path(value = ".") {
    if (
      typeof value !== "string" ||
      !value ||
      value.includes("\0") ||
      value.includes(":")
    )
      throw Error(
        "Đường dẫn không hợp lệ; dùng đường dẫn tương đối trong workspace.",
      );
    const parts = value.replaceAll("\\", "/").split("/");
    if (parts.some((part) => sensitive(part)))
      throw Error(
        "Không truy cập thư mục hệ thống, dependency hoặc file bí mật.",
      );
    const target = resolve(this.root, value);
    if (
      !inside(this.root, target) ||
      this.protectedRoots.some((root) => inside(root, target))
    )
      throw Error("Đường dẫn nằm ngoài phạm vi workspace được phép.");
    const canonicalRoot = await realpath(this.root);
    let current = this.root;
    for (const part of relative(this.root, target).split(sep).filter(Boolean)) {
      current = join(current, part);
      try {
        const stat = await lstat(current);
        if (
          stat.isSymbolicLink() ||
          !inside(canonicalRoot, await realpath(current))
        )
          throw Error("Không truy cập symlink hoặc junction trong workspace.");
      } catch (error) {
        if (error.code === "ENOENT") break;
        throw error;
      }
    }
    return target;
  }
  async list(value = ".", depth = 2) {
    const directory = await this.path(value);
    const files = [];
    const visit = async (path, level) => {
      const entries = await readdir(path, { withFileTypes: true });
      for (const entry of entries.sort((a, b) =>
        a.name.localeCompare(b.name),
      )) {
        if (
          files.length >= 350 ||
          sensitive(entry.name) ||
          entry.isSymbolicLink()
        )
          continue;
        const target = join(path, entry.name);
        if (this.protectedRoots.some((root) => inside(root, target))) continue;
        files.push(
          relative(this.root, target).replaceAll("\\", "/") +
            (entry.isDirectory() ? "/" : ""),
        );
        if (entry.isDirectory() && level > 0) await visit(target, level - 1);
      }
    };
    await visit(directory, Math.min(3, Math.max(0, Number(depth) || 0)));
    return { files, truncated: files.length >= 350 };
  }
  async read(value) {
    const path = await this.path(value);
    const handle = await open(path, "r");
    try {
      if ((await handle.stat()).size > 100000)
        throw Error("File quá lớn (tối đa 100 KB). Chọn file nguồn nhỏ hơn.");
      const content = await handle.readFile("utf8");
      if (content.includes("\0")) throw Error("Chỉ đọc file văn bản.");
      return { path: relative(this.root, path).replaceAll("\\", "/"), content };
    } finally {
      await handle.close();
    }
  }
  async write(value, content, expectedContent) {
    if (
      typeof content !== "string" ||
      Buffer.byteLength(content) > 100000 ||
      content.includes("\0")
    )
      throw Error("Nội dung phải là văn bản, tối đa 100 KB.");
    if (!(expectedContent === null || typeof expectedContent === "string"))
      throw Error(
        "Cần expectedContent từ read_file; dùng null khi tạo file mới.",
      );
    const path = await this.path(value);
    let before = null;
    try {
      before = (await this.read(value)).content;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    if (before !== expectedContent)
      throw Error(
        "File đã thay đổi hoặc đã tồn tại. Đọc lại file trước khi ghi.",
      );
    await mkdir(dirname(path), { recursive: true });
    await this.path(value);
    const handle = await open(path, before === null ? "wx" : "r+");
    try {
      if (before !== null && (await handle.readFile("utf8")) !== before)
        throw Error("File thay đổi trong lúc ghi. Hãy đọc lại.");
      await handle.write(
        Buffer.from(content),
        0,
        Buffer.byteLength(content),
        0,
      );
      await handle.truncate(Buffer.byteLength(content));
    } finally {
      await handle.close();
    }
    return {
      path: relative(this.root, path).replaceAll("\\", "/"),
      before,
      after: content,
    };
  }
  async check(check, cwd = ".", signal) {
    if (!["test", "build", "lint", "typecheck"].includes(check))
      throw Error("Chỉ chạy npm script test, build, lint hoặc typecheck.");
    const directory = await this.path(cwd);
    const packagePath = await this.path(join(cwd, "package.json"));
    const manifest = JSON.parse(await readFile(packagePath, "utf8"));
    if (typeof manifest.scripts?.[check] !== "string")
      throw Error(
        `package.json tại ${cwd} chưa có script ${check}. Hãy thêm script phù hợp trước khi kiểm tra.`,
      );
    signal?.throwIfAborted();
    const npm =
      process.env.npm_execpath ||
      resolve(dirname(process.execPath), "node_modules/npm/bin/npm-cli.js");
    const env = Object.fromEntries(
      Object.entries(process.env).filter(
        ([key]) =>
          !/(KEY|TOKEN|SECRET|PASSWORD|CREDENTIAL|^AI_|^npm_|^NODE_TEST|^NODE_OPTIONS$)/i.test(
            key,
          ),
      ),
    );
    env.CI = "true";
    env.NO_COLOR = "1";
    const startedAt = new Date().toISOString();
    return new Promise((resolveCheck, reject) => {
      const child = spawn(process.execPath, [npm, "run", check], {
        cwd: directory,
        env,
        windowsHide: true,
        detached: process.platform !== "win32",
        stdio: ["ignore", "pipe", "pipe"],
      });
      let output = "",
        timedOut = false,
        aborted = false,
        stopping = false,
        treeCleanupTimer,
        stopTimer;
      const spawnedAt = Date.now();
      const append = (chunk) => {
        output = (output + chunk.toString()).slice(-24000);
      };
      child.stdout.on("data", append);
      child.stderr.on("data", append);
      const terminate = () => {
        if (child.pid && process.platform === "win32") {
          const killer = spawn(
            "taskkill",
            ["/PID", String(child.pid), "/T", "/F"],
            { windowsHide: true, stdio: "ignore" },
          );
          killer.on("error", () => child.kill());
          // npm may spawn cmd/node while taskkill is enumerating its tree. A late
          // child retains ParentProcessId after its parent exits; collect it too.
          treeCleanupTimer = setTimeout(() => {
            const script = `$rootProcessId=${child.pid}; $knownProcessIds=[System.Collections.Generic.HashSet[int]]::new(); [void]$knownProcessIds.Add($rootProcessId); for($round=0;$round -lt 3;$round++){ $snapshot=@(Get-CimInstance Win32_Process); do { $found=$false; foreach($item in $snapshot){ if($knownProcessIds.Contains([int]$item.ParentProcessId) -and -not $knownProcessIds.Contains([int]$item.ProcessId)){ [void]$knownProcessIds.Add([int]$item.ProcessId); $found=$true } } } while($found); foreach($item in $snapshot){ if($knownProcessIds.Contains([int]$item.ProcessId)){ Stop-Process -Id ([int]$item.ProcessId) -Force -ErrorAction SilentlyContinue } }; Start-Sleep -Milliseconds 100 }`;
            const cleanupProcess = spawn(
              "powershell.exe",
              [
                "-NoLogo",
                "-NoProfile",
                "-NonInteractive",
                "-WindowStyle",
                "Hidden",
                "-Command",
                script,
              ],
              { windowsHide: true, stdio: "ignore" },
            );
            cleanupProcess.on("error", () => child.kill());
          }, 1000);
        } else if (child.pid) {
          try {
            process.kill(-child.pid, "SIGKILL");
          } catch {
            child.kill("SIGKILL");
          }
        }
      };
      const stop = () => {
        if (stopping) return;
        stopping = true;
        // Allow npm's initial Windows shell to appear before enumerating its
        // descendants. Killing npm during bootstrap can orphan the new shell.
        stopTimer = setTimeout(
          terminate,
          process.platform === "win32"
            ? Math.max(0, 500 - (Date.now() - spawnedAt))
            : 0,
        );
      };
      const timer = setTimeout(() => {
        timedOut = true;
        stop();
      }, this.checkTimeout);
      const abort = () => {
        aborted = true;
        stop();
      };
      signal?.addEventListener("abort", abort, { once: true });
      const cleanup = () => {
        clearTimeout(timer);
        clearTimeout(treeCleanupTimer);
        clearTimeout(stopTimer);
        signal?.removeEventListener("abort", abort);
      };
      child.on("error", (error) => {
        cleanup();
        reject(error);
      });
      child.on("close", (exitCode) => {
        cleanup();
        resolveCheck({
          check,
          cwd,
          command: `npm run ${check}`,
          startedAt,
          finishedAt: new Date().toISOString(),
          exitCode,
          timedOut,
          aborted,
          passed: exitCode === 0 && !timedOut && !aborted,
          output,
        });
      });
    });
  }
}
