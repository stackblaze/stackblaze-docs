A bucket's real name, public and in-cluster endpoints, and access key (the secret stays hidden):

```sh
stackblaze bucket info media-eugq -p docs-cli-12100335 -e dev
```

```text
OK media-eugq (object storage)
  bucket:      docs-cli-12100335-dev-media-eugq-c644345a
  endpoint:    https://s3.cloud-dev-central-1.us-central-1.stackblaze.cloud
  in-cluster:  http://media-eugq.docs-cli-12100335-dev.svc.cluster.local:9000
  region:      us-east-1
  access key:  <access key>
  Secret hidden; stackblaze bucket credentials media-eugq
```
