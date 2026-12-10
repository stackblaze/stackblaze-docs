Upload a 20 MB file and download it again. Files go straight to the bucket in parallel parts; a key ending in `/` keeps the file's name:

```sh
stackblaze bucket cp backup.tar.gz s3://media-eugq/backups/ -p docs-cli-12100335 -e dev
stackblaze bucket cp s3://media-eugq/backups/backup.tar.gz restore/ -p docs-cli-12100335 -e dev
```

```text
OK Uploaded backup.tar.gz → s3://media-eugq/backups/backup.tar.gz
  20.0 MB in 8.6 s
OK Downloaded s3://media-eugq/backups/backup.tar.gz → restore/backup.tar.gz
  20.0 MB in 3.9 s
```
