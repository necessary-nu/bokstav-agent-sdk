import { expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { findLettaCli } from "../cli-resolver.js";
import pkg from "../../package.json";

test("fork package identity retains the compatible CLI peer contract", () => {
  expect(pkg.name).toBe("@necessary/bokstav-agent-sdk");
  expect(pkg.peerDependencies["@necessary/bokstav-code"]).toBe(">=0.34.98 <0.35.0");
  expect(pkg.devDependencies["@necessary/bokstav-code"]).toBe("0.34.98");
  expect(pkg.dependencies["@letta-ai/letta-client"]).toBeDefined();
});

test("CLI resolver prefers LETTA_CLI_PATH and otherwise resolves Bokstav", () => {
  const previous = process.env.LETTA_CLI_PATH;
  const dir = mkdtempSync(join(tmpdir(), "bokstav-resolver-"));
  try {
    const explicit = join(dir, "custom-cli.js");
    writeFileSync(explicit, "");
    process.env.LETTA_CLI_PATH = explicit;
    expect(findLettaCli()).toBe(explicit);
    process.env.LETTA_CLI_PATH = join(dir, "missing.js");
    expect(findLettaCli()).toBe(createRequire(import.meta.url).resolve("@necessary/bokstav-code"));
  } finally {
    if (previous === undefined) delete process.env.LETTA_CLI_PATH;
    else process.env.LETTA_CLI_PATH = previous;
    rmSync(dir, { recursive: true, force: true });
  }
});
