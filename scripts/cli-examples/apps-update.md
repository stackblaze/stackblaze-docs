Plan moving an image app to a new tag with the HTTP health check on, so the new version only takes traffic once `/` answers. Then apply it.

```sh
stackblaze apps update hello-web -p docs-cli-12100335 --phase dev \
  --tag plain-text --healthcheck-path /
stackblaze apply -p docs-cli-12100335 -e dev
```

```text
  tag: latest → plain-text
  healthcheck: (none) → true
  healthcheck path: (none) → /
  healthcheck startup seconds: (none) → 90
  healthcheck timeout seconds: (none) → 3
  healthcheck period seconds: (none) → 10
  spec deployOverrides: (none) → (changed)
OK Planned 7 change(s) on hello-web. Run `stackblaze apply` to apply.
OK Changeset #11 applied
applied  cmxgtveao004bpz01x8veitct  hello-web-2hcd
```
