Plan a PostgreSQL database for the app and apply it. The database is named after the app, and the app gets `DATABASE_URL`, `PGHOST` and the other connection variables. `stackblaze wait` follows the rollout:

```sh
stackblaze addons add postgres -p docs-cli-12100618 -e dev -a hello-web
stackblaze apply -p docs-cli-12100618 -e dev
stackblaze wait -p docs-cli-12100618 -e dev -a hello-web
```

```text
  add-ons: (none) → Cluster
OK Planned 1 change(s) on hello-web. Run `stackblaze apply` to apply.
OK Changeset #3 applied
applied  cmxgzounw003ar101ofz8zajj  hello-web-kbi8
Waiting for docs-cli-12100618/dev/hello-web-kbi8 to be ready (up to 10m00s)…
  docs-cli-12100618/dev/hello-web-kbi8: deploying — Addon hello-web-kbi8-postgresql-121s: Setting up primary; addon hello-web-kbi8-postgresql-121s deploying; rolling out (Updated env vars (DATABASE_URL, PGDATABASE, PGHOST, +5), shared add-ons): waiting for the new pod (2s elapsed)
…
  docs-cli-12100618/dev/hello-web-kbi8: deploying — Waiting for database; addon hello-web-kbi8-postgresql-121s deploying (35s elapsed)
OK docs-cli-12100618/dev/hello-web-kbi8 is ready
url: https://hello-web-kbi8.cloud-dev-central-1.stackblaze.app
```

A `kind` from `stackblaze addons list` works too, e.g. `stackblaze addons add --kind Cluster`.
