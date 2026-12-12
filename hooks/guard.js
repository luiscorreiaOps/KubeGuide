#!/usr/bin/env node
// KubeGuide guardrail (second layer of defence).
// The MCP server runs with --read-only and read_only/denied_resources in mcp-config.toml. This hook additionally:
//   1. blocks any tool that changes the cluster (create, update, delete, exec, helm install...);
//   2. blocks reading Kubernetes Secrets, so credentials never reach the conversation.
// Exit code 2 blocks the tool call and shows the message on stderr to Claude.

const MUTATING = /(create|update|apply|patch|delete|remove|scale|restart|rollout|exec|run|install|uninstall|upgrade|drain|cordon|taint|label|annotate)/i;
const READ_SUFFIX = /(_list|_get|_log|_logs|_top|_view|_describe)$/i;

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let event;
  try {
    event = JSON.parse(raw);
  } catch {
    process.exit(0); // not our payload; server-side safeguards still apply
  }

  const tool = String(event.tool_name || "");
  const short = tool.replace(/^mcp__plugin_kubeguide_kubernetes__/, "");
  const input = JSON.stringify(event.tool_input || {});

  // 1. Secrets are never read.
  if (/"(kind|resource|resourceType|type)"\s*:\s*"(v1\/)?secrets?"/i.test(input) || /^secrets?_/i.test(short)) {
    block("KubeGuide: reading Kubernetes Secrets is blocked. Ask the user to inspect it themselves.");
  }

  // 2. Anything that could change the cluster is blocked.
  if (MUTATING.test(short) && !READ_SUFFIX.test(short)) {
    block(
      `KubeGuide: "${short}" would change the cluster and KubeGuide is in read-only mode. ` +
        "Explain what you would change and give the user the exact command or manifest to review and apply themselves."
    );
  }

  process.exit(0);
});

function block(message) {
  process.stderr.write(message + "\n");
  process.exit(2);
}
