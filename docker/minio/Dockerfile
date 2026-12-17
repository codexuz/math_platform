# MinIO built from its official source. MinIO no longer publishes community images
# (quay.io/minio/minio and minio/minio on Docker Hub both refuse pulls), so the stack compiles the
# server itself, pinned to a release. The app creates its bucket on the first upload.
#
# MINIO_VERSION is the Go module version of a MinIO release tag. The default is
# RELEASE.2025-10-15T17-29-55Z (commit 9e49d5e7a648). To move to another tag, look it up with:
#   curl https://proxy.golang.org/github.com/minio/minio/@v/<tag with each capital as !lowercase>.info
FROM golang:1.24-alpine AS build
ARG MINIO_VERSION=v0.0.0-20251015172955-9e49d5e7a648
ENV CGO_ENABLED=0 GOTOOLCHAIN=auto
RUN go install -trimpath -ldflags "-s -w" "github.com/minio/minio@${MINIO_VERSION}"

FROM alpine:3.22
# Runs as root like the official image did, so a minio-data volume from earlier deploys stays writable.
RUN apk add --no-cache ca-certificates && mkdir -p /data
COPY --from=build /go/bin/minio /usr/local/bin/minio
EXPOSE 9000 9001
VOLUME /data
ENTRYPOINT ["minio"]
CMD ["server", "/data", "--console-address", ":9001"]
