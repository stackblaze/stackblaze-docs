Grow a volume in place from 1 GiB to 2 GiB (never smaller, no restart):

```sh
stackblaze volume resize uploads --size 2Gi -p docs-cli-12100335 -e dev -a hello-web
stackblaze apply -p docs-cli-12100335 -e dev
stackblaze volume list -p docs-cli-12100335 -e dev -a hello-web
```

```text
  volume uploads size: 1Gi → 2Gi
OK Planned 1 change(s) on hello-web. Run `stackblaze apply` to apply.
OK Changeset #15 applied
applied  cmxgtvyql003lqu013q5ylxo6  hello-web-2hcd
┌─────────┬───────────────┬──────┬────────┐
│ Name    │ Mount         │ Size │ Class  │
├─────────┼───────────────┼──────┼────────┤
│ uploads │ /data/uploads │ 2Gi  │ shared │
└─────────┴───────────────┴──────┴────────┘
```
