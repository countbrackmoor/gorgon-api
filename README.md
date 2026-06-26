# gorgon-api

Cloudflare Worker backing cloud persistence for [gorgon.live](https://gorgon.live) tools.

**Stack:** Cloudflare Workers + KV (+ D1 later for OneSpan).
**URL:** `gorgon-api.workers.dev` (custom domain `api.gorgon.live` planned).
**Cost:** $0 (free tier).

## Routes

| Method | Path             | Auth   | Notes |
|--------|------------------|--------|-------|
| GET    | `/health`        | none   | Liveness check |
| GET    | `/system/state`  | bearer | Returns `{ state, lastModified }` or `{ state: null, lastModified: null }` if never written |
| PUT    | `/system/state`  | bearer | Body: `{ state, lastModified? }` |

Auth header: `Authorization: Bearer <DEVICE_TOKEN>`

## Setup (one-time, Cloudflare dashboard)

1. **Connect repo:** Workers & Pages → Create → Connect to Git → select `gorgon-api`.
2. **Create KV namespace:** Workers & Pages → KV → Create namespace `GORGON_KV`. Copy the ID.
3. **Bind KV to Worker:** Worker → Settings → Variables → KV Namespace Bindings → add `GORGON_KV` → select the namespace. Also paste the ID into `wrangler.toml` and commit.
4. **Set secret:** Worker → Settings → Variables and Secrets → Add → name `DEVICE_TOKEN`, type Secret, value = `openssl rand -hex 32` output.
5. **Deploy:** push to `main`; auto-deploys.

## Per-tool client config

Each gorgon.live tool stores its cloud config in `localStorage` key `gorgon.cloud.config`:

```json
{ "url": "https://gorgon-api.workers.dev", "token": "<DEVICE_TOKEN>" }
```

## KV key conventions

| Key              | Owner         | Shape |
|------------------|---------------|-------|
| `system:state`   | The System    | `{ state, lastModified }` |
| `office:log`     | Office Tracker (planned) | `{ state, lastModified }` |
| `office:config`  | Office Tracker (planned) | `{ state, lastModified }` |
| `playlistur:lists:<name>` | Playlistur (planned) | `{ state, lastModified }` |
| `horrified:campaign:<id>` | Horrified (planned) | `{ state, lastModified }` |
