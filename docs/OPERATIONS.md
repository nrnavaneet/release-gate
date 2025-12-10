# Operations Guide

## Running Locally
- Set `RELEASE_GATE_CONFIG` to a YAML file with environments, providers, and policies.
- Use `--dry-run` to run the gating flow without applying changes.
- Logs are structured; set `LOG_LEVEL=debug` for verbose traces.

## Deploying
- Ship as a small Node service or run it as a CLI in your existing CD pipeline.
- Keep cluster credentials external (e.g., kubeconfig via env/volume).
- Rollout windows are enforced best-effort; if omitted, gating falls back to concurrency checks.

## Operational Notes
- Concurrency: Per-environment limits are enforced in-memory; add persistence if you run multiple replicas.
- Rollbacks: Kubernetes rollback is wired; Helm rollback is stubbed (see provider TODO).
- Drift checks: Planned to compare rendered manifests to live cluster state; currently a stub in Gate Service.
- Metrics: Replace the placeholder metrics sink with your preferred backend for real SLOs.

## Troubleshooting
- Gating blocks without detail: run with `--dry-run --debug` to inspect failed checks.
- Window mismatch: verify timezone in your config; window parsing is currently lenient.
- Unexpected overlaps: ensure a single leader instance or add shared locking if you scale horizontally.

