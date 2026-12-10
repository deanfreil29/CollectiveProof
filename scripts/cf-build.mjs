import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const env = spawnSync(process.execPath, [path.join(root, "scripts/write-cloudflare-env.mjs")], {
  stdio: "inherit",
  cwd: root,
});

if (env.status !== 0) {
  process.exit(env.status ?? 1);
}

const build = spawnSync("npx", ["opennextjs-cloudflare", "build", ...process.argv.slice(2)], {
  stdio: "inherit",
  cwd: root,
  shell: true,
});

process.exit(build.status ?? 1);
