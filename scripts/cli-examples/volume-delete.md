Plan detaching a volume from an app. Type the volume name to confirm, or pass `-y`; then apply the plan.

```sh
stackblaze volume delete uploads -p docs-cli-12100618 -e dev -a hello-web
stackblaze apply -p docs-cli-12100618 -e dev
stackblaze volume list -p docs-cli-12100618 -e dev -a hello-web
```

```text
!  This will detach volume uploads from the app.
Type the volume name to confirm: uploads
  volume uploads: /data/uploads (1Gi) → (none)
OK Planned 1 change(s) on hello-web. Run `stackblaze apply` to apply.
OK Changeset #2 applied
applied  cmxgzooia0034r101gm4glxbm  hello-web-kbi8
No extra volumes on this app.
```
