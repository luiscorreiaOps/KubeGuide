---
name: k8s-overview
description: Give a plain-language overview of a Kubernetes cluster or namespace - health, what is running, resource usage, recent problems - and answer "what is in my cluster" questions using the kubernetes MCP tools. Use for status checks, inventories and "is everything ok" questions.
---

# Understand the cluster

The user may not know Kubernetes. Use plain language and reply in the user's language.

## Rules
- Read-only. Never change anything and never read Secrets.
- Open every answer with the **context (cluster) and namespace** being inspected. If the name suggests production (`prod`, `production`, `prd`), say so.
- Prefer a short summary first; offer details on request.

## Health check ("is everything ok?")
1. Nodes: count and any not `Ready`, or under memory/disk/PID pressure.
2. Pods in the namespace (or all namespaces if asked): count by phase, and list those not healthy or restarting a lot.
3. Deployments/StatefulSets: desired vs. ready replicas.
4. Recent `Warning` events, grouped by reason.
5. Resource usage, if metrics are available: top pods/nodes by CPU and memory. If metrics are not available, say so.

## Inventory ("what is running?")
Group by namespace, then by workload; mention the image version, replica count and whether each is healthy. For a namespace, list its Deployments, Services and Ingresses and how they connect.

## Answer format
- **Verdict**: healthy / needs attention / has problems, in one line.
- **Details**: a short table or list of only the things that matter.
- **Suggested next step**: for example, "ask me to diagnose the `payments-api` pod".

For anything broken, continue with the `k8s-diagnose` skill.
