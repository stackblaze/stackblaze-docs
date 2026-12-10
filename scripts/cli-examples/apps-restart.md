Plan a rolling restart of an app by name (same image, no rebuild), then apply it.

```sh
stackblaze apps restart hello-web -p docs-cli-12100335 -e dev
stackblaze apply -p docs-cli-12100335 -e dev
```

```text
  restart app hello-web-2hcd
OK Planned 1 change(s) on hello-web. Run `stackblaze apply` to apply.
OK Changeset #8 applied
applied  cmxgtuxp90043pz014zkpfkqa  restart hello-web-2hcd
```
