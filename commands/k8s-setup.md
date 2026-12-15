---
description: Check that KubeGuide can reach your Kubernetes cluster and explain what to fix if not
---

You are running the KubeGuide setup check. The user may not be a Kubernetes expert, so use plain words, short sentences and no jargon. Reply in the user's language.

Run these checks in order. Stop at the first failure, explain it simply, and give the exact next step.

1. **Node.js** - run `node --version` in the shell. KubeGuide's connector is started with `npx`, so Node 18 or newer is needed. If missing, tell the user to install it from nodejs.org and restart Claude Code.
2. **Cluster access file** - check that `~/.kube/config` exists (or that `KUBECONFIG` is set). If not, the user needs a cluster login first. Common cases:
   - Amazon EKS: `aws eks update-kubeconfig --name <cluster> --region <region>`
   - Google GKE: `gcloud container clusters get-credentials <cluster> --region <region>`
   - Azure AKS: `az aks get-credentials --resource-group <group> --name <cluster>`
   - Otherwise: ask their platform team for a kubeconfig file.
3. **Connection** - using the `kubernetes` MCP tools, call `configuration_view` (with `minified: false` to see every context) to find the current context, then call `namespaces_list` to confirm the cluster responds. If it times out, mention VPN or bastion access as the likely cause.
4. **Where am I** - report clearly: current context (cluster), default namespace, and the number of nodes if available.
5. **Production warning** - if the context or cluster name contains `prod`, `production` or `prd`, say so in a highlighted line and remind the user that KubeGuide is read-only: it can look and explain, but cannot change anything.

Finish with a short summary: what works, what does not, and 3 example questions the user can ask next, for example:
- "Why is the checkout pod restarting?"
- "Is everything healthy in the payments namespace?"
- "Which deployments are using the most memory?"

Never print Secret values or kubeconfig tokens.
