# Release Gate

A lightweight release gating service for Kubernetes and Helm deployments. It runs preflight checks, applies rollout policies, and coordinates provider-specific hooks so teams can ship safely across clusters and regions without heavyweight CD stacks.

## Why
- Keep fast-moving teams from skipping critical preflight checks.
- Enforce rollout safety rails (concurrency, health thresholds, rollback triggers).
- Collect minimal deployment signals for observability without binding to a single vendor.

## Features
- Preflight checks: config validation, image provenance, dependency readiness.
- Rollout policies: per-environment concurrency limits and rollout windows.
- Provider hooks: Kubernetes and Helm providers with extension points for other targets.
- Observability: basic structured logging and pluggable metrics sink.
- Drift awareness: detects obvious config drift before applying (see TODO in gate service).

## Project Structure
```
release-gate/
  docs/
    ARCHITECTURE.md
    OPERATIONS.md
  src/
    core/
      pipeline-manager.ts
      gate-service.ts
    providers/
      kubernetes-provider.ts
      helm-provider.ts
    utils/
      logger.ts
    config.ts
    index.ts
    types.ts
  package.json
  tsconfig.json
```

## Quickstart
1) Install dependencies:
```
npm install
```
2) Set `RELEASE_GATE_CONFIG=/path/to/config.yaml`.
3) Run a dry-run check:
```
npm start -- --env staging --commit abc123 --dry-run
```
4) Run a controlled rollout:
```
npm start -- --env prod --commit def456
```

## Configuration
See `docs/ARCHITECTURE.md` for the expected config shape. Example (also in `configs/sample.yaml`):
```
environments:
  - name: staging
    kubeContext: gke-team-staging
    concurrencyLimit: 2
    rolloutWindow:
      days: ["Mon", "Tue", "Wed", "Thu"]
      startHour: 9
      endHour: 18
  - name: prod
    kubeContext: gke-team-prod
    concurrencyLimit: 1
providers:
  staging:
    type: kubernetes
    namespace: "staging"
  prod:
    type: helm
    chartPath: "./charts/app"
    releaseName: "app"
    namespace: "prod"
policies:
  requireSignedImages: true
  driftCheck: true
  blockOnWarnings: true
```
Key sections:
- `environments`: names, cluster contexts, rollout windows, concurrency limits.
- `providers`: settings for k8s/Helm hooks.
- `policies`: thresholds for health, drift, and rollback.

## Testing
```
npm test
```

## License
MIT

