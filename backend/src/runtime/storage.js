import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

export class RuntimeStorage {
  constructor(root) {
    this.root = root;
    this.queue = Promise.resolve();
  }
  async read(folder, id, fallback = null) {
    try {
      return JSON.parse(
        await readFile(join(this.root, folder, `${id}.json`), "utf8"),
      );
    } catch (error) {
      if (error.code === "ENOENT") return fallback;
      throw error;
    }
  }
  write(folder, id, value) {
    const serialized = JSON.stringify(value, null, 2);
    const operation = this.queue.then(async () => {
      const directory = join(this.root, folder);
      await mkdir(directory, { recursive: true });
      const target = join(directory, `${id}.json`);
      await writeFile(`${target}.tmp`, serialized, "utf8");
      await rename(`${target}.tmp`, target);
    });
    this.queue = operation.catch(() => {});
    return operation;
  }
  async runs() {
    let files;
    try {
      files = await readdir(join(this.root, "runs"));
    } catch (error) {
      if (error.code === "ENOENT") return [];
      throw error;
    }
    return Promise.all(
      files
        .filter((file) => /^[\w-]+\.json$/.test(file))
        .map((file) => this.read("runs", file.slice(0, -5))),
    );
  }
}
