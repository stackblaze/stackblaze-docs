Plan autoscaling between 1 and 2 web instances and apply it, then go back to a fixed single instance.

```sh
stackblaze apps scale -p docs-cli-12100335 -e dev -a hello-web --autoscale web=1:2
stackblaze apply -p docs-cli-12100335 -e dev
stackblaze apps scale -p docs-cli-12100335 -e dev -a hello-web --autoscale-off web web=1
stackblaze apply -p docs-cli-12100335 -e dev
```

```text
  autoscale: false → true
  autoscale min: 2 → 1
  autoscale max: 3 → 2
  autoscale target cpu: (none) → 80
OK Planned 4 change(s) on hello-web. Run `stackblaze apply` to apply.
OK Changeset #12 applied
applied  cmxgtvhvw004cpz0179akivbg  hello-web-2hcd
  replicas: 2 → 1
  autoscale: true → false
  autoscale min: 1 → 0
  autoscale max: 2 → 0
OK Planned 4 change(s) on hello-web. Run `stackblaze apply` to apply.
OK Changeset #13 applied
applied  cmxgtvllc003gqu014drb7ixz  hello-web-2hcd
```

Your plan caps instances per service; applying more fails with `Your plan allows up to 2 instances per service. Upgrade for more. (HTTP 402)`.
