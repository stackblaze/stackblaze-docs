Plan a 1 GiB persistent volume at `/data/uploads`, then apply it. The app rolls out with it.

```sh
stackblaze volume add uploads --mount /data/uploads --size 1Gi -p docs-cli-12100335 -e dev -a hello-web
stackblaze apply -p docs-cli-12100335 -e dev
```

```text
  volume uploads: (none) → /data/uploads (1Gi)
OK Planned 1 change(s) on hello-web. Run `stackblaze apply` to apply.
OK Changeset #14 applied
applied  cmxgtvukd004mpz010m72cmra  hello-web-2hcd
```
