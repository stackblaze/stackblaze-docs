With `--shell`, the bucket's keys as `export` lines for the AWS CLI and SDKs (keys masked here):

```sh
eval "$(stackblaze bucket credentials media-eugq -p docs-cli-12100335 -e dev --shell)"
stackblaze bucket credentials media-eugq -p docs-cli-12100335 -e dev --shell
```

```text
export AWS_ACCESS_KEY_ID=<masked>
export AWS_SECRET_ACCESS_KEY=<masked>
export AWS_REGION='us-east-1'
export AWS_ENDPOINT_URL='https://s3.cloud-dev-central-1.us-central-1.stackblaze.cloud'
export S3_BUCKET='docs-cli-12100335-dev-media-eugq-c644345a'
export AWS_REQUEST_CHECKSUM_CALCULATION=when_required
export AWS_RESPONSE_CHECKSUM_VALIDATION=when_required
```

After the `eval`, `aws s3 ls "s3://$S3_BUCKET/"` works against the bucket.
