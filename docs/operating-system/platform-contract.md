# Command center / local operating-system contract

Status: proposed design, not implemented API. No local hardware-control endpoints are added by this document.

## Boundaries
The web interface requests capabilities; it does not grant itself privileges. A native service verifies caller identity, permission, input and resource scope independently. Private cloud provider calls remain authenticated and owner-checked on the server. A local login must not be treated as authorization to a cloud account.

The future native implementation lives in a separate project. This app may later gain an adapter that consumes the contract without importing native code into browser or server bundles.

## Service envelope
- Requests: contract version, unique request ID, operation, validated arguments and explicit permission context supplied through a secure native channel, not trusted form fields.
- Responses: matching request ID, success data or a structured error code, timestamp and capability-specific metadata.
- Error codes: unavailable, unsupported, permission_denied, invalid_input, not_found, conflict, cancelled, internal_error.
- Version negotiation: unsupported contract versions fail explicitly. The interface must not infer success from an empty response.
- Transport: choose only after runtime selection. Prefer an origin-bound native bridge; if loopback HTTP is required, authenticate every request and enforce origin checks. Localhost alone is not a security boundary.
- Credentials: never expose privileged tokens in URLs, logs, exported settings or general interface state. Never authorize arbitrary origins or arbitrary shell commands.

## Proposed capabilities
| Capability | Minimum operations | Safety and semantics |
| --- | --- | --- |
| platform | Get version, supported capabilities and health | Honest unavailable/unsupported states; no invented sensors or services |
| identity | Get local identity; lock session | Local permissions remain distinct from cloud authentication; account lifecycle design deferred |
| settings | Read and atomically save versioned settings | Validate shared source values; return conflicts rather than silently overwriting concurrent edits; no credentials in ordinary settings |
| records | List, read, create, update, delete owner records | Scope to local owner; validate kind/payload; preserve stable IDs; revisions for conflicting changes |
| files | Pick, read and write user-authorized files | Use opaque handles rather than unrestricted paths; prevent traversal and unauthorized access; atomic writes where supported. Status: cloud implementation live (OS Drive), native local store pending |
| telemetry | Read supported sensor values and observation times | Read-only; finite bounded values based on sensor type; stale timestamps remain visible; unavailable values are not zero |
| applications | List approved apps; launch an approved app | Allowlisted IDs, validated arguments, least privilege; no arbitrary command execution |
| media | Query local media support and control approved local playback | YouTube stays provider/runtime-dependent; report actual playback state, not assumed autoplay success |
| power | Request shutdown or restart | Explicit confirmation and authorization; flush pending writes; no destructive fallback |
| recovery | Export personal data and request approved update/recovery flow | Separate privileged permission; verified artifacts; usable rollback; never export provider credentials |

## Offline behavior
Local files, settings and records remain available. Weather, email, calendar, cloud AI and provider streaming are external capabilities and may be unavailable. Do not claim queued email was sent or a calendar write was accepted before the provider confirms it. Cloud/local synchronization and conflict policy require a later explicit design.

## Existing Windows bridge transition
Keep the current hashed-pairing-token telemetry receiver during prototyping. The replacement native bridge must preserve the read-only boundary and value validation, but cloud pairing tokens must not become native administrator credentials. Retire the Windows companion only after native readings are qualified on the target hardware.

## Contract qualification
- Reject unauthenticated callers, wrong origins, unsupported versions and invalid inputs.
- Deny cross-owner records and unauthorized files; test path traversal and arbitrary launch arguments.
- Return correct stale, unavailable and conflict states.
- Restart the native service during writes and confirm integrity/recovery.
- Test without network and confirm that local basics still work.
- Verify that navigating command-center screens retains the focus timer and media session.

## Deferred implementation choices
Transport, kernel architecture, native language, browser engine, local storage engine, local authentication, synchronization, permission prompts and update tooling require platform feasibility work. This contract fixes the boundaries, not those implementation decisions.
## Implemented capability names (web side)
The command center's system bridge (`src/lib/platform/bridge.ts`) asks for: `display`, `tasks.read`, `tasks.control`, `power`, `network`, `audio`, `updates`, `files.sync`. Each returns `available`, `read-only`, or `unsupported`. The browser reports display only; the Windows companion reports read-only display, tasks and network and never `tasks.control`. A native system exposes `window.commandOS` and decides every action with its own permission check.

### files.sync
See [local-drive.md](./local-drive.md) for the change log, cursor and conflict rules.
