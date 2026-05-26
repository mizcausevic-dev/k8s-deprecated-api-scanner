# k8s-deprecated-api-scanner

Scan a directory of **Kubernetes YAML manifests** for deprecated / removed `apiVersion` usage. Pure offline transform — no cluster access, no kubectl required.

Catches the upgrade-prep cases that bite teams when they jump a K8s minor: `extensions/v1beta1` Deployments, `networking.k8s.io/v1beta1` Ingress, `policy/v1beta1` PodDisruptionBudget, `batch/v1beta1` CronJob, `autoscaling/v2beta1/v2beta2` HPA, the v1beta1 RBAC family, and more.

> Status: v0.1.0 — Node 20/22 supported, library + CLI. Lane #3 (Kubernetes control planes).

## What it reports

For every matching `<apiVersion>/<kind>` in the catalog:

| Field | Example |
|---|---|
| severity | `removed` (high) or `deprecated` (medium) |
| apiVersion / kind | `networking.k8s.io/v1beta1` / `Ingress` |
| resource | `production/legacy-ingress` |
| replacement | `networking.k8s.io/v1` |
| deprecated → removed | `1.19 → 1.22` |
| source | `manifests/legacy-ingress.yaml:0` |

The catalog covers 27 well-known deprecation events drawn from the upstream [Kubernetes deprecation guide](https://kubernetes.io/docs/reference/using-api/deprecation-guide/).

## CLI

```
npx k8s-deprecated-api-scanner <manifests-dir>
    [--format json|markdown|summary]
    [--skip path-substring,path-substring]
    [--fail-on-removed]
    [--fail-on-any]
    [--out FILE]
```

Walks the directory recursively, inspects every `*.yaml` / `*.yml`, multi-doc files included.

Exit codes:
- `0` — clean (or `--fail-on-*` not set)
- `1` — `--fail-on-removed` and a removed-API finding present, OR `--fail-on-any` and any finding present
- `2` — usage / I/O error

Drop it into CI to gate Helm-chart / manifest PRs before a K8s upgrade.

## Library

```ts
import { scan, toMarkdown, lookupDeprecation, DEPRECATED_APIS } from "k8s-deprecated-api-scanner";

const report = scan("./manifests");
console.log(report.findings);          // [{ apiVersion, kind, replacement, severity, … }]
console.log(toMarkdown(report));

// Probe the catalog directly:
const dep = lookupDeprecation("extensions/v1beta1", "Ingress");
console.log(dep?.replacement);         // "networking.k8s.io/v1"
```

## Why no full YAML parser?

The scanner only needs `apiVersion`, `kind`, and `metadata.{name,namespace}` from each document — the rest of the spec is irrelevant. A minimal top-level-scalar inspector + `^---$` splitter gets it done without pulling in a YAML dep, which keeps the install + audit surface tiny.

## Composes with

- [**`governance-disclosure-operator`**](https://github.com/mizcausevic-dev/governance-disclosure-operator), [**`scheduled-audit-operator`**](https://github.com/mizcausevic-dev/scheduled-audit-operator), [**`llm-cost-budget-operator`**](https://github.com/mizcausevic-dev/llm-cost-budget-operator) — sibling lane-#3 surfaces. Run this scanner against the operators' Helm `templates/` before publishing a new chart.

## Develop

```
npm install
npm run lint && npm run typecheck && npm run coverage && npm run build
npm run demo
```

## License

[AGPL-3.0-or-later](LICENSE)
