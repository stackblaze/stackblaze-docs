Edit the app's variables in your editor. Here the editor changed `LOG_LEVEL`, deleted `MAINTENANCE` and added `CACHE_TTL`; after you save and quit, the CLI lists the changes and asks before it plans them.

```sh
stackblaze variables edit -p docs-cli-12100335 -e dev -a hello-web
```

```text
+ CACHE_TTL
~ LOG_LEVEL
- MAINTENANCE
Plan 3 change(s) to docs-cli-12100335/dev/hello-web-2hcd? Type "yes": yes
  env LOG_LEVEL: debug → info
  env MAINTENANCE: off → (none)
  env CACHE_TTL: (none) → 600
OK Planned 3 change(s) on hello-web. Run `stackblaze apply` to apply.
```
