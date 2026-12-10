Apply everything planned in an environment as one numbered changeset:

```sh
stackblaze apply -p docs-cli-12100335 -e dev
```

```text
OK Changeset #1 applied
applied  cmxgttm8z003epz015ues5zb0  hello-web-2hcd
```

Pass `--id` (repeatable) to apply only some planned changes, or a path to apply manifests instead.
