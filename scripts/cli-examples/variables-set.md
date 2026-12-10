Plan two variables. Nothing changes until you apply the plan; `stackblaze plan` shows it and `stackblaze apply` ships everything planned in the environment as one changeset.

```sh
stackblaze variables set LOG_LEVEL=debug FEATURE_SEARCH=on -p docs-cli-12100335 -e dev -a hello-web
```

```text
  env LOG_LEVEL: (none) → debug
  env FEATURE_SEARCH: (none) → on
OK Planned 2 change(s) on hello-web. Run `stackblaze apply` to apply.
```

In a script or CI, `--apply` plans the change and applies it right away:

```sh
stackblaze variables set MAINTENANCE=off --apply -p docs-cli-12100335 -e dev -a hello-web
```

```text
  env MAINTENANCE: (none) → off
OK Changeset #2 applied
applied  cmxgttzuj002nqu01wv5bx2pe  hello-web
```

To keep a secret out of your shell history, pipe it in: `printf %s "$SECRET" | stackblaze variables set API_KEY --stdin`.
