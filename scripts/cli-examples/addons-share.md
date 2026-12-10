Plan connecting a second app, `notes`, to a database that already runs in the environment, then apply it:

```sh
stackblaze addons share cluster-example-full-d68e -p docs-cli-12100335 -e dev --with notes
stackblaze apply -p docs-cli-12100335 -e dev
stackblaze addons list -p docs-cli-12100335 -e dev -a notes --attached
```

```text
  shared add-ons: (none) → cluster-example-full-d68e
OK Planned 1 change(s) on notes. Run `stackblaze apply` to apply.
OK Changeset #17 applied
applied  cmxgtzr5m003kvp01150zbxtc  notes-4lyr
OK docs-cli-12100335/dev/notes-4lyr
cluster-example-full-d68e  kind=Cluster  phase=running
```
