Plan a PostgreSQL database for the app and apply it; the `kind` comes from `stackblaze addons list`. The app gets `DATABASE_URL`, `PGHOST` and the other connection variables. `stackblaze wait` follows the rollout:

```sh
stackblaze addons add --kind Cluster -p docs-cli-12100335 -e dev -a hello-web
stackblaze apply -p docs-cli-12100335 -e dev
stackblaze wait -p docs-cli-12100335 -e dev -a hello-web
```

```text
  add-ons: (none) → Cluster
OK Planned 1 change(s) on hello-web. Run `stackblaze apply` to apply.
OK Changeset #16 applied
applied  cmxgtwvej002cvp01gu14oh5k  hello-web-2hcd
Waiting for docs-cli-12100335/dev/hello-web-2hcd to be ready (up to 10m00s)…
  docs-cli-12100335/dev/hello-web-2hcd: deploying — Addon cluster-example-full-d68e: Setting up primary; addon cluster-example-full-d68e deploying; rolling out (Updated env vars (DATABASE_URL, PGDATABASE, PGHOST, +5), shared add-ons): waiting for the new pod (2s elapsed)
…
  docs-cli-12100335/dev/hello-web-2hcd: deploying — Rolling out hello-web-2hcd-web (53s elapsed)
OK docs-cli-12100335/dev/hello-web-2hcd is ready
url: https://hello-web-2hcd.cloud-dev-central-1.stackblaze.app
```
