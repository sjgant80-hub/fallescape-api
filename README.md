# fallescape-api

HTTP wrapper around [`@ai-native-solutions/fallescape-sdk`](https://github.com/sjgant80-hub/fallescape-sdk). Build, validate, encrypt, and decrypt sovereign recovery manifests over REST.

**MIT · AI Native Solutions**

## Run

```bash
npm install
npm start
# fallescape-api listening on :8787
```

Or via Docker:

```bash
docker compose up --build
```

## Endpoints

```
GET  /                       endpoint index
GET  /health                 { ok, sdk }
GET  /locations              the 5-location rule
GET  /threats                threat / response matrix
GET  /recovery-walk          6-step recovery walk
GET  /kit-categories         KEYS · MANIFEST · CONTACTS · SECRETS · DOCS · RECOVERY_SCRIPT
GET  /build-workflow         5-step build workflow

POST /manifest/new           { owner_name, fingerprint? }
POST /manifest/add-repo      { manifest, name, url, mirrors? }
POST /manifest/add-mirror    { manifest, host, url, note? }
POST /manifest/add-domain    { manifest, domain, registrar?, dns_records? }
POST /manifest/add-contact   { manifest, name, role?, channels? }
POST /manifest/add-pointer   { manifest, pointer }
POST /manifest/validate      { manifest }
POST /manifest/fingerprint   { manifest }
POST /manifest/plan-push     { manifest }
POST /manifest/paper-card    { manifest, recovery_url }
POST /encrypt                { manifest, passphrase }
POST /decrypt                { envelope, passphrase }
```

## Smoke test

```bash
curl -s localhost:8787/health

# Build a manifest end-to-end
curl -s -X POST localhost:8787/manifest/new \
  -H 'content-type: application/json' \
  -d '{"owner_name":"Jane Doe"}' | tee m.json

curl -s -X POST localhost:8787/encrypt \
  -H 'content-type: application/json' \
  -d "{\"manifest\":$(cat m.json),\"passphrase\":\"a-long-escape-passphrase\"}"
```

## License

MIT.
