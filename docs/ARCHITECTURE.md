# Architecture

Release Gate is a small service that coordinates deployment gating across environments. It is designed to plug into existing CD flows and run preflight checks before any Helm chart or Kubernetes manifest is applied.

## Components
- **Pipeline Manager**: Orchestrates the gating flow: load config, evaluate rollout windows, run preflight checks, invoke provider hooks, and emit status.
- **Gate Service**: Performs validation (config shape, image tags, dependency readiness) and drift checks, then applies policy decisions (block, warn, allow).
- **Providers**: Environment-specific executors. Today: Kubernetes and Helm. They share a narrow interface for apply/diff/rollback.
- **Metrics/Logging**: Minimal structured logger; metrics sink is pluggable (see `utils/metrics.ts` placeholder).

## Flow (happy path)
1. Load config via `config.ts` (YAML) and merge environment overrides.
2. Pipeline Manager enforces rollout windows and concurrency for the target environment.
3. Gate Service runs validation and drift checks. On failure it blocks early.
4. Provider executes apply/diff; rollout status returned to Pipeline Manager.
5. Metrics/logs are emitted; rollback hooks are invoked on failures.

## Gaps / Future Work
- Drift detection: Gate Service needs deeper config/state comparison beyond the current stub.
- Rollout windows: Only partially enforced; weekday/hour rules are not fully parsed.
- Metrics: Exporter is a stub; wire to Prometheus/OpenTelemetry as needed.
- Helm parity: Rollback and status reporting should mirror Kubernetes provider behavior.

