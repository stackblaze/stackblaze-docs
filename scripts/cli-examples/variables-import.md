Plan every variable from a `.env` file. Variables that aren't in the file stay as they are (pass `--replace` to remove them).

```sh
cat .env.production
stackblaze variables import .env.production -p docs-cli-12100335 -e dev -a hello-web
```

```text
CACHE_TTL=300
SUPPORT_EMAIL=help@example.com
  env CACHE_TTL: (none) → 300
  env SUPPORT_EMAIL: (none) → help@example.com
OK Planned 2 change(s) on hello-web. Run `stackblaze apply` to apply.
```
