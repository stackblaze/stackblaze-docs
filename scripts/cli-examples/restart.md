Plan a restart of an app's pods without rebuilding or re-pulling it, then apply it.

```sh
stackblaze restart -p docs-cli-12100335 -e dev -a hello-web
stackblaze apply -p docs-cli-12100335 -e dev
```

```text
  restart app hello-web-2hcd
OK Planned 1 change(s) on hello-web. Run `stackblaze apply` to apply.
OK Changeset #7 applied
applied  cmxgtuup3002xqu01qqvw84xh  restart hello-web-2hcd
```
