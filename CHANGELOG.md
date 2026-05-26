# Changelog

## v0.1.0 — 2026-05-27

- Initial release: scan a directory of Kubernetes YAML manifests for deprecated / removed `apiVersion` usage.
- Catalog covers 27 well-known deprecation events: `extensions/v1beta1` Deployment/DaemonSet/ReplicaSet/Ingress/NetworkPolicy; `apps/v1beta1`+`apps/v1beta2` Deployment/StatefulSet; `networking.k8s.io/v1beta1` Ingress; `rbac.authorization.k8s.io/v1beta1` Role/RoleBinding/ClusterRole/ClusterRoleBinding; `batch/v1beta1` CronJob; `policy/v1beta1` PodSecurityPolicy + PodDisruptionBudget; `autoscaling/v2beta1` + `v2beta2` HPA; `certificates.k8s.io/v1beta1` CSR; `admissionregistration.k8s.io/v1beta1` Validating/MutatingWebhookConfiguration; `apiregistration.k8s.io/v1beta1` APIService; `storage.k8s.io/v1beta1` CSIDriver/CSINode; `flowcontrol.apiserver.k8s.io/v1beta1` FlowSchema/PriorityLevelConfiguration.
- Library API: `scan(root, opts)` → `ScanReport`; `lookupDeprecation(apiVersion, kind)`; `splitYamlDocs`, `inspectDoc`, `listManifestFiles` helpers; `DEPRECATED_APIS` catalog export.
- Formatters: `toMarkdown(report)` and `toSummary(report)`.
- CLI: `k8s-deprecated-api-scanner <manifests-dir>` with `--format json|markdown|summary`, `--skip path,path`, `--fail-on-removed`, `--fail-on-any`, `--out FILE`.
- Multi-document YAML aware (`---` separator). Minimal top-level inspector — no yaml-parser dep.
- Lane #3 (Kubernetes control planes), sibling of `governance-disclosure-operator`, `scheduled-audit-operator`, `llm-cost-budget-operator`.
- Node 20/22 CI (lint, typecheck, coverage, build, demo, `npm audit`), AGPL-3.0-or-later, Dependabot.
