# KubeGuide

A Kubernetes assistant for Claude Code that simplifies cluster diagnostics, troubleshooting and operational insights through natural language, with built-in security guardrails and read-only access by default.

Portuguese: see [README.pt-BR.md](README.pt-BR.md).

## Install

In Claude Code:

```
/plugin marketplace add luiscorreiaOps/KubeGuide
/plugin install kubeguide@kubeguide
```

Then run:

```
/k8s-setup
```

It checks that Node.js and your cluster login work, shows which cluster and namespace you are looking at, and tells you how to fix anything missing.

## Use it

Just ask, in your own words:

- "Why is the checkout pod restarting?"
- "Is everything healthy in the payments namespace?"
- "What is running in staging?"
- "Which deployments use the most memory?"

## Requirements

- Claude Code
- Node.js 18+ (the Kubernetes connector is started with `npx`)
- A working kubeconfig (`~/.kube/config`) that can reach your cluster. Private clusters need VPN or bastion access first.

KubeGuide uses the kubeconfig and current context you already have. It does not store credentials.

## Safety

KubeGuide is **read-only** in this version:

1. The connector ([kubernetes-mcp-server](https://github.com/containers/kubernetes-mcp-server)) is started with `--read-only` and loads `mcp-config.toml`, which exposes read-only tools and denies access to Kubernetes Secrets on the server side.
2. A hook (`hooks/guard.js`) blocks any tool call that looks like a change, and blocks reading Kubernetes Secrets.
3. Skills tell Claude to always state which cluster and namespace it is inspecting, and to flag production.

For real protection, also use a dedicated Kubernetes identity with minimal RBAC (for example, the built-in `view` ClusterRole). Client-side guardrails help, but your cluster's RBAC is the final authority.

## What it runs and connects to

- `npx kubernetes-mcp-server@0.2.0 --read-only --config ${CLAUDE_PLUGIN_ROOT}/mcp-config.toml`: downloads this pinned package from the npm registry and runs it locally with read-only tools and Secret access denied by its configuration. It talks only to the Kubernetes API server in your kubeconfig.
- `node hooks/guard.js`: a local script that reads the tool call from stdin and allows or blocks it. It makes no network calls and sends no data anywhere.
- The skills and the `/k8s-setup` command are plain instructions for Claude. They may run `node --version` and check that `~/.kube/config` exists.

Nothing is sent to the plugin author or any third party.

## What is inside

```
.claude-plugin/plugin.json        plugin metadata
.claude-plugin/marketplace.json   lets people install it from this repo
.mcp.json                         Kubernetes connector (read-only)
commands/k8s-setup.md             /k8s-setup guided check
skills/k8s-diagnose/              pod and workload troubleshooting
skills/k8s-overview/              cluster and namespace health, inventory
mcp-config.toml                   connector settings (read-only, Secrets denied)
hooks/                            guardrails
```

## Roadmap

- Opt-in write mode for non-production namespaces
- Skills for GitOps (Argo CD, Flux), Helm and rollouts
- Per-team conventions file (namespaces, labels, deploy process)

## License

MIT
