import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const input = process.argv[2];
if (!input) {
  throw new Error("Usage: bun scripts/bootstrap-local.ts <built-bokstav-cli-checkout>");
}
const cli = resolve(input);
const peer = JSON.parse(readFileSync(join(cli, "package.json"), "utf8"));
if (
  peer.name !== "@necessary/bokstav-code" ||
  !/^0\.34\.(\d+)$/.test(peer.version) ||
  Number(peer.version.split(".")[2]) < 98
) {
  throw new Error("Expected @necessary/bokstav-code >=0.34.98 <0.35.0");
}
if (!existsSync(join(cli, "dist/types/app-server-client.d.ts"))) {
  throw new Error("Build the Bokstav CLI before bootstrapping the SDK");
}
if (lstatSync(join(root, "node_modules"), { throwIfNoEntry: false })) {
  throw new Error("SDK node_modules already exists; refusing to overwrite it");
}
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const dependencies = { ...pkg.dependencies, ...pkg.devDependencies };
delete dependencies["@necessary/bokstav-code"];
const fixture = mkdtempSync(join(tmpdir(), "bokstav-sdk-"));
console.log(`Local dependency fixture: ${fixture}`);
writeFileSync(
  join(fixture, "package.json"),
  JSON.stringify({ private: true, dependencies }, null, 2),
);
const install = Bun.spawnSync(["npm", "install", "--no-audit", "--no-fund"], {
  cwd: fixture,
  stdout: "inherit",
  stderr: "inherit",
});
if (install.exitCode !== 0) process.exit(install.exitCode);
mkdirSync(join(fixture, "node_modules/@necessary"), { recursive: true });
symlinkSync(cli, join(fixture, "node_modules/@necessary/bokstav-code"), "dir");
symlinkSync(join(fixture, "node_modules"), join(root, "node_modules"), "dir");
console.log("Actual local CLI peer linked. Run bun run check, bun test, and bun run build.");
