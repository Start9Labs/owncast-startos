# Updating the upstream version

Owncast ships as the upstream image `owncast/owncast` on Docker Hub, pinned by `dockerTag` on the `owncast` image in `startos/manifest/index.ts`.

## Determining the upstream version

Upstream tags releases `v<semver>` on [owncast/owncast](https://github.com/owncast/owncast) and publishes the image without the `v`:

```bash
gh release view -R owncast/owncast --json tagName -q .tagName
curl -s "https://hub.docker.com/v2/repositories/owncast/owncast/tags?page_size=20" | jq -r '.results[].name'
docker manifest inspect owncast/owncast:<version> | jq -r '.manifests[].platform | "\(.os)/\(.architecture)"'
```

A release is usable only once its tag lists both `linux/amd64` and `linux/arm64`.

## Applying the bump

Set `dockerTag` to `owncast/owncast:<version>` and the version in `startos/versions/current.ts` to `<version>:0`.

`ownerScript` in `startos/utils.ts` drives Owncast's admin API (`/api/status`, `/api/admin/serverconfig`, `/api/admin/config/rtmpserverbindaddress`, `/api/admin/config/streamkeys`) and the `-adminpassword` flag. Check the release's `openapi.yaml` and `main.go` for a renamed endpoint or flag, then run a fresh install and Set Admin Password before shipping: a broken script fails install outright.
