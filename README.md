<p align="center">
  <img src="icon.svg" alt="Owncast Logo" width="21%">
</p>

# Owncast on StartOS

> Everything not listed in this document should behave the same as upstream
> Owncast. If a feature, setting, or behavior is not mentioned here,
> the upstream documentation is accurate and fully applicable — see the
> Documentation section of `instructions.md` for links.

[Owncast](https://github.com/owncast/owncast) is a self-hosted live streaming server: broadcasting software pushes RTMP to it, and viewers watch adaptive HLS with live chat in the browser. This package runs it unmodified, replaces its well-known default credentials before it ever starts, and puts its RTMP ingest behind TLS.

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

The package runs upstream's official image, unmodified, in one subcontainer.

| Property      | Value                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------ |
| Image         | `owncast/owncast` (upstream, unmodified; bundles ffmpeg)                                   |
| Architectures | x86_64, aarch64                                                                            |
| Entrypoint    | `/app/owncast -webserverip 0.0.0.0 -webserverport 8080 -rtmpport 1935`, working dir `/app` |
| Subcontainer  | `owncast` — the server, as root                                                            |

The install step and the **Set Admin Password** action each run a short-lived Owncast in a temporary subcontainer against the same volume, then stop it.

Video is transcoded in software (x264). Hardware encoders Owncast lists in its dashboard (VA-API, QSV, V4L2) have no device passed through and fail if selected.

## Volume and Data Layout

Owncast keeps everything in one data directory, which is a subpath of the single `main` volume.

| Path in volume                                                          | Mounted at  | Contents                                                                               |
| ----------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------- |
| `data/`                                                                 | `/app/data` | Owncast's data directory                                                               |
| `data/owncast.db`                                                       | —           | SQLite database (WAL mode): every setting, stream keys, chat history, users, followers |
| `data/hls/`                                                             | —           | live HLS segments, regenerated while streaming                                         |
| `data/tmp/`                                                             | —           | thumbnail and transcoder scratch                                                       |
| `data/logs/`                                                            | —           | rotating Owncast and transcoder logs                                                   |
| `data/emoji/`, `data/plugins/`, `data/plugin-storage/`, `data/logo.png` | —           | custom emoji, installed plugins and their state, uploaded logo                         |
| `store.json`                                                            | not mounted | StartOS-side state (see File Models)                                                   |

## File Models

Owncast has no configuration file: its settings live in its database and are edited in its own dashboard. The package writes one file of its own.

`store.json` holds `adminPasswordSet`, a boolean. Install writes `false`; **Set Admin Password** writes `true`. It records only that a password was set — never the password — and decides whether the admin-password task is raised.

The package also writes three database settings, through Owncast's own mechanisms:

| Setting                                     | Written how                                   | When            | A dashboard edit…                                   |
| ------------------------------------------- | --------------------------------------------- | --------------- | --------------------------------------------------- |
| Web server address and port, RTMP port      | `-webserverip/-webserverport/-rtmpport` flags | every start     | reverts on the next start                           |
| RTMP bind address (`::`)                    | admin API                                     | install only    | sticks, and breaks ingest (see Limitations)         |
| Stream keys (random key replacing `abc123`) | admin API                                     | install only    | sticks — keys are the user's to manage from then on |
| Admin password (bcrypt hash)                | `-adminpassword` flag                         | the action only | sticks until the action is run again                |

## Dependencies

None.

## Network Access and Interfaces

All three interfaces share host `main`, so a domain added to it is offered on both bindings. The Web Interface and Admin Dashboard are the same port at different paths.

| Interface       | ID      | Type | Port                                | Purpose                                                                                                  |
| --------------- | ------- | ---- | ----------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Web Interface   | `ui`    | ui   | 8080 (HTTP, TLS added by StartOS)   | stream page, chat (websocket), API, HLS segments                                                         |
| Admin Dashboard | `admin` | ui   | 8080, path `/admin/`                | Owncast's admin dashboard; the browser prompts for HTTP Basic credentials (`admin` + the admin password) |
| Stream Ingest   | `rtmp`  | api  | 1935 (RTMP); RTMPS on external 1936 | where OBS or other broadcasting software pushes, path `/live`                                            |

RTMP sends the stream key in cleartext, and anyone holding a key can broadcast to the audience, so the plaintext port is published only to the server itself (other services, over the bridge). From the LAN and the internet only RTMPS exists, with StartOS terminating TLS: `rtmps://<address>:1936/live`, stream key in the separate field. Owncast listens for RTMP on `::`, so IPv6 clients connect too.

Viewer delivery is all through the Web Interface, so its upload bandwidth is roughly viewers × the stream's bitrate.

## Installation and First-Run Flow

Owncast ships with admin password `abc123` and stream key `abc123`. The package removes both before the service can start.

1. During install, a temporary Owncast starts with a random admin password that is never shown, binds RTMP on `::`, replaces the stream key list with one random key, verifies the password, and stops. This creates the database.
2. A critical task to run **Set Admin Password** is raised; it blocks starting until run.
3. The user runs it and opens the Admin Dashboard interface, signing in as `admin` at the browser's prompt. The generated stream key is under **Server Setup → Stream Keys** there.

Owncast's own first-run defaults (server name, video quality, chat) are left as upstream ships them.

## Actions

### Set Admin Password (`set-admin-password`)

- **When:** first setup (it is the task's action), or whenever the admin password is lost. Not needed to change the password — that works in the dashboard and sticks.
- **What it changes:** the bcrypt hash in `owncast.db`, by running a temporary Owncast with `-adminpassword`, verifying a login with it, and stopping it; then `adminPasswordSet` in `store.json`. Nothing else in the database is touched.
- **Cost:** a few seconds. Owncast must be stopped first — it caches the hash, so a reset under a running server would not take effect.
- **Repeat safety:** each run replaces the password; the previous one, including any set in the dashboard, stops working.
- **Outputs:** username `admin` and the new password.

## Tasks

| Task                                         | Severity | Raised when                                             | Cleared by                                                                                   |
| -------------------------------------------- | -------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Set an admin password (→ Set Admin Password) | critical | `adminPasswordSet` is false — after every fresh install | running Set Admin Password once; it does not return, and a restore carries the cleared state |

## Health Checks

| Check         | Probes                                 | Failure means                                                                                                                                                                                             |
| ------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web Interface | `GET http://127.0.0.1:8080/api/status` | Owncast isn't serving. Normally under a few seconds on start; persistently, read the logs — a crash at startup is usually an unreadable database or a port the database holds that the flags couldn't fix |

There is no check for ingest: no broadcaster connected is the normal state. An ingest problem shows in the logs as `invalid streaming key` (wrong key), or a stream that connects and drops with an ffmpeg `Could not write header` (the source sends no audio while audio passthrough is on).

## Backups and Restore

The `main` volume is copied wholesale, with Owncast stopped, so `owncast.db` and its WAL files are captured consistently.

Excluded: `data/hls/`, `data/tmp/` and `data/logs/`, all regenerated on the next start. A restore brings back every setting, the admin password, stream keys, chat history and followers, and needs nothing further — no task is raised.

## Limitations and Differences

1. **Plain RTMP is not reachable from the LAN or internet** — only RTMPS on 1936. Broadcasting software must accept the server's certificate: through a domain with a Let's Encrypt certificate it is publicly trusted; on a `.local` or IP address the StartOS root CA must be trusted by the broadcasting machine's OS.
2. **Changing the RTMP bind address in the dashboard breaks ingest.** It must stay `::`; the package sets it only at install.
3. **Ports changed in the dashboard revert** on the next start (web 8080, RTMP 1935), since the interfaces bind those.
4. **No hardware transcoding.** No GPU device is passed through; use x264 or video passthrough.
5. **Owncast's built-in `-backupdir` database dumps are not enabled**; StartOS backups cover the database.
6. **Server URL is not set by the package.** Federation, directory listing and share links need it set in the dashboard to the public HTTPS address viewers use.

---

## Quick Reference for AI Consumers

```yaml
package_id: owncast
image: owncast/owncast
architectures: [x86_64, aarch64]
subcontainers: [owncast]
volumes:
  main: /app/data (subpath data/)
file_models:
  - store.json
startos_managed_env_vars: []
dependencies: none
interfaces:
  ui: { type: ui, port: 8080 }
  admin: { type: ui, port: 8080 }
  rtmp: { type: api, port: 1935 }
actions:
  - set-admin-password
tasks:
  - { action: set-admin-password, severity: critical }
health_checks:
  - owncast
```
