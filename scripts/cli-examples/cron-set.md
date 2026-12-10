Plan a scheduled task that runs every night at 02:00 UTC in the app's image, then apply it. Use `sh -c '…'` when the command needs a shell.

```sh
stackblaze cron set nightly-report --schedule "0 2 * * *" \
  --command "sh -c 'echo report for \$(date -u +%F); nginx -v'" \
  -p docs-cli-12100335 -e dev -a hello-web
stackblaze apply -p docs-cli-12100335 -e dev
```

```text
  spec cronjobs: (set) → (changed)
OK Planned 1 change(s) on hello-web. Run `stackblaze apply` to apply.
OK Changeset #9 applied
applied  cmxgtv1670044pz01gne99skp  hello-web-2hcd
```

Run it again with only `--schedule` or only `--command` to change just that.
