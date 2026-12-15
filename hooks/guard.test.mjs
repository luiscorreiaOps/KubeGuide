import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const guardPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "guard.js");

function runGuard(event) {
  return spawnSync(process.execPath, [guardPath], {
    input: JSON.stringify(event),
    encoding: "utf8",
  });
}

test("blocks reading Secrets via resources_list", () => {
  const result = runGuard({
    tool_name: "mcp__plugin_kubeguide_kubernetes__resources_list",
    tool_input: { apiVersion: "v1", kind: "Secret", namespace: "default" },
  });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /Secrets is blocked/);
});

test("blocks a mutating tool call (resources_delete)", () => {
  const result = runGuard({
    tool_name: "mcp__plugin_kubeguide_kubernetes__resources_delete",
    tool_input: { apiVersion: "apps/v1", kind: "Deployment", name: "nginx", namespace: "default" },
  });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /read-only mode/);
});

test("allows a legitimate read call (pods_list_in_namespace)", () => {
  const result = runGuard({
    tool_name: "mcp__plugin_kubeguide_kubernetes__pods_list_in_namespace",
    tool_input: { namespace: "default" },
  });
  assert.equal(result.status, 0);
});

test("allows pods_log even though it contains 'log'", () => {
  const result = runGuard({
    tool_name: "mcp__plugin_kubeguide_kubernetes__pods_log",
    tool_input: { namespace: "default", name: "nginx-abc123" },
  });
  assert.equal(result.status, 0);
});

test("ignores payloads it doesn't recognize instead of blocking", () => {
  const result = spawnSync(process.execPath, [guardPath], {
    input: "not json",
    encoding: "utf8",
  });
  assert.equal(result.status, 0);
});
