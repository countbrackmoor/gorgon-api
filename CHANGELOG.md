# Changelog

All notable changes to this project will be documented in this file.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.1] - 2026-06-27

### Fixed
- Replaced `REPLACE_WITH_KV_NAMESPACE_ID` placeholder in `wrangler.toml` with real KV namespace ID (`4215a43d09084f0980c8edd5d1dde6e0`). Unblocks first successful deploy via the GitHub → Cloudflare auto-deploy pipeline.

## [0.1.0] - 2026-06-26

### Added
- Initial Cloudflare Worker scaffold (`src/index.js`).
- Routes: `GET /health`, `GET /system/state`, `PUT /system/state`.
- Bearer-token auth via `DEVICE_TOKEN` secret (all routes except `/health`).
- CORS allowlist for `gorgon.live`, `www.gorgon.live`, `countbrackmoor.github.io`.
- KV binding `GORGON_KV` for key/value persistence (The System first user).
- `wrangler.toml` config with KV binding placeholder.
- `package.json` minimal Worker project definition.
- README with route table, setup steps, and KV key conventions.
