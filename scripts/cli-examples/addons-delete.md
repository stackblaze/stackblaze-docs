Plan detaching a shared database from the `notes` app. Type `yes` to confirm; the database keeps running with its data (`--destroy` deletes it too).

```sh
stackblaze addons delete cluster-example-full-d68e -p docs-cli-12100335 -e dev -a notes
stackblaze apply -p docs-cli-12100335 -e dev
```

```text
!  This will DETACH addon cluster-example-full-d68e from docs-cli-12100335/dev/notes-4lyr: the app loses its connection variables. The shared add-on itself keeps running with its data (delete it with --destroy).
Type "yes" to continue: yes
  shared add-ons: cluster-example-full-d68e → (none)
OK Planned 1 change(s) on notes. Run `stackblaze apply` to apply.
OK Changeset #18 applied
applied  cmxgu0yen002itl019tpuppww  notes-4lyr
```
