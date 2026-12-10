Without a path, `plan` shows the environment's planned changes: edits made with the CLI, the dashboard or the AI chat, with before → after values:

```sh
stackblaze plan -p docs-cli-12100335 -e dev
```

```text
OK 2 planned change(s) in docs-cli-12100335/dev
▸ cmxgttm8z003epz015ues5zb0
  App     hello-web-2hcd
  Change  app-update
  Source  CLI
  Who     Docs Writer
  When    2026-12-10 00:36 UTC

▸ cmxgttnm3003fpz01z3jn3uwn
  App     hello-web-2hcd
  Change  app-update
  Source  CLI
  Who     Docs Writer
  When    2026-12-10 00:36 UTC
cmxgttm8z003epz015ues5zb0  hello-web-2hcd
  env LOG_LEVEL: (none) → debug
  env FEATURE_SEARCH: (none) → on
cmxgttnm3003fpz01z3jn3uwn  hello-web-2hcd
  env CACHE_TTL: (none) → 300
  env SUPPORT_EMAIL: (none) → help@example.com
Run `stackblaze apply` to apply. Drop one with `stackblaze discard <id>`.
```

Preview what a folder of manifests would change before you apply it. `infra/shop-api.app.yaml` declares one new app:

```yaml
apiVersion: stackblaze.com/v1
kind: StackBlazeApp
metadata:
  name: shop-api
  pipeline: github-demo-cw8z
  phase: dev
spec:
  deploymentstrategy: docker
  image:
    repository: nginxinc/nginx-unprivileged
    tag: "1.27"
    containerPort: 8080
  resources:
    requests:
      cpu: 100m
      memory: 128Mi
    limits:
      cpu: 500m
      memory: 256Mi
  web:
    replicaCount: 1
```

```sh
stackblaze plan infra/
```

```text
create app github-demo-cw8z/dev/shop-api

Plan: 1 to create, 0 to update
```

With `--json`, e.g. to fail a CI job when anything would change:

```sh
stackblaze plan infra/ --json
```

```text
{
  "create": 1,
  "update": 0,
  "unchanged": 0,
  "resources": [
    {
      "kind": "StackBlazeApp",
      "name": "shop-api",
      "pipeline": "github-demo-cw8z",
      "phase": "dev",
      "action": "create"
    }
  ]
}
```

While the project's Infrastructure as Code switch is off, plan is refused (exit 3):

```sh
stackblaze plan infra/
```

```text
x  plan failed for app github-demo-cw8z/dev/shop-api: Infrastructure as Code is not enabled for project "github-demo-cw8z". Enable it under Project Settings → General → Infrastructure as Code. Or from the CLI: stackblaze projects iac on -p github-demo-cw8z
```
