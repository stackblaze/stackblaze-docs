Plan deleting an app. Databases only it uses aren't part of the plan unless you pass `--apply`; `apply` asks before it deletes anything (pass `-y` in a script).

```sh
stackblaze apps delete hello-web -p docs-cli-12100335 -e dev
stackblaze apply -p docs-cli-12100335 -e dev
```

```text
  app: hello-web-2hcd → (none)
OK Planned 1 change(s) on hello-web. Run `stackblaze apply` to apply.
!  Databases only hello-web uses are not part of the plan: cluster-example-full-d68e. After applying, delete them with `stackblaze addons delete --instance <name> --destroy -p docs-cli-12100335 -e dev`, or plan the delete with --apply to remove them together.
This plan DELETES hello-web-2hcd with any data only they hold.
Apply 1 change(s) to docs-cli-12100335/dev? Type "yes": yes
OK Changeset #19 applied
applied  cmxgu14au003vvp01h30e8uay  delete hello-web-2hcd
```
