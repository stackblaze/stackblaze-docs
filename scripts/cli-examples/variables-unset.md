Plan removing a variable. Type `yes` to confirm, or pass `-y`; then apply the plan.

```sh
stackblaze variables unset FEATURE_SEARCH -p docs-cli-12100335 -e dev -a hello-web
stackblaze apply -p docs-cli-12100335 -e dev
```

```text
!  This will DELETE 1 variable(s) from docs-cli-12100335/dev/hello-web-2hcd: FEATURE_SEARCH
Type "yes" to continue: yes
  env FEATURE_SEARCH: on → (none)
OK Planned 1 change(s) on hello-web. Run `stackblaze apply` to apply.
OK Changeset #3 applied
applied  cmxgtuf35002oqu01g3hww11k  hello-web-2hcd
```
