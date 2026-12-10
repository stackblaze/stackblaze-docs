Plan removing a scheduled task. Type the task name to confirm, or pass `-y`; then apply the plan.

```sh
stackblaze cron delete nightly-report -p docs-cli-12100335 -e dev -a hello-web
stackblaze apply -p docs-cli-12100335 -e dev
```

```text
!  This removes the scheduled task nightly-report from docs-cli-12100335/dev/hello-web-2hcd.
Type the task name to confirm: nightly-report
  spec cronjobs: (set) → (changed)
OK Planned 1 change(s) on hello-web. Run `stackblaze apply` to apply.
OK Changeset #10 applied
applied  cmxgtv4tn0036qu01q5c3bu87  hello-web-2hcd
```
