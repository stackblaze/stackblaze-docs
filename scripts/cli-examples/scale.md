Plan two web instances, then apply the plan.

```sh
stackblaze scale web=2 -p docs-cli-12100335 -e dev -a hello-web
stackblaze apply -p docs-cli-12100335 -e dev
```

```text
  replicas: 1 → 2
  autoscale min: 1 → 2
OK Planned 2 change(s) on hello-web. Run `stackblaze apply` to apply.
OK Changeset #5 applied
applied  cmxgtuo8b003xpz01r6en89sj  hello-web-2hcd
```
