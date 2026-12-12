# KubeGuide

Assistente de Kubernetes para o Claude Code que facilita diagnóstico, troubleshooting e visão operacional do cluster em linguagem natural, com proteções de segurança e acesso somente leitura por padrão.

## Instalação

No Claude Code:

```
/plugin marketplace add luiscorreiaOps/KubeGuide
/plugin install kubeguide@kubeguide
```

Depois execute:

```
/k8s-setup
```

O comando verifica se o Node.js e o acesso ao cluster funcionam, mostra qual cluster e namespace você está olhando e explica como corrigir o que estiver faltando.

## Como usar

Basta perguntar com suas palavras:

- "Por que o pod do checkout está reiniciando?"
- "Está tudo saudável no namespace payments?"
- "O que está rodando no staging?"
- "Quais deployments usam mais memória?"

## Requisitos

- Claude Code
- Node.js 18+ (o conector do Kubernetes é iniciado com `npx`)
- Um kubeconfig funcional (`~/.kube/config`) com acesso ao cluster. Clusters privados exigem VPN ou bastion antes.

O KubeGuide usa o kubeconfig e o contexto atual que você já tem. Ele não armazena credenciais.

## Segurança

Nesta versão o KubeGuide é **somente leitura**:

1. O conector é iniciado com `--read-only` e carrega o `mcp-config.toml` (com `read_only = true`), que expõe somente ferramentas de leitura e nega no servidor o acesso a recursos `v1/Secret`.
2. Um hook (`hooks/guard.js`) bloqueia qualquer chamada que pareça uma alteração e bloqueia a leitura de Secrets.
3. As skills instruem o Claude a sempre informar qual cluster e namespace está inspecionando e a destacar produção.

Para proteção real, use também uma identidade dedicada no Kubernetes com RBAC mínimo (por exemplo, a ClusterRole `view`). Os guardrails do lado do cliente ajudam, mas o RBAC do cluster é a autoridade final.

## Roadmap

- Modo de escrita opcional para namespaces fora de produção
- Skills para GitOps (Argo CD, Flux), Helm e rollouts
- Arquivo de convenções por time (namespaces, labels, processo de deploy)

## Licença

MIT
