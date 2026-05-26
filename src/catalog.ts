// Catalog of deprecated / removed Kubernetes API versions.
// Source: https://kubernetes.io/docs/reference/using-api/deprecation-guide/
// Each entry maps "<apiVersion>/<kind>" → metadata about when it was deprecated,
// when it was/will be removed, and what the replacement is.

export type DeprecationStatus = "deprecated" | "removed";

export interface DeprecationEntry {
  apiVersion: string;
  kind: string;
  deprecatedIn: string; // e.g. "1.16"
  removedIn?: string;   // e.g. "1.22"
  /** Recommended replacement apiVersion. */
  replacement: string;
  status: DeprecationStatus;
  /** Optional notes (renamed fields, behavioral changes). */
  notes?: string;
}

/**
 * Subset of K8s deprecation events — the high-impact ones operators trip over.
 * Not exhaustive; meant to catch the common upgrade-prep cases without false positives.
 */
export const DEPRECATED_APIS: DeprecationEntry[] = [
  // Workloads — apps/v1 is the long-lived replacement.
  {
    apiVersion: "extensions/v1beta1",
    kind: "Deployment",
    deprecatedIn: "1.6",
    removedIn: "1.16",
    replacement: "apps/v1",
    status: "removed"
  },
  {
    apiVersion: "extensions/v1beta1",
    kind: "DaemonSet",
    deprecatedIn: "1.6",
    removedIn: "1.16",
    replacement: "apps/v1",
    status: "removed"
  },
  {
    apiVersion: "extensions/v1beta1",
    kind: "ReplicaSet",
    deprecatedIn: "1.6",
    removedIn: "1.16",
    replacement: "apps/v1",
    status: "removed"
  },
  {
    apiVersion: "apps/v1beta1",
    kind: "Deployment",
    deprecatedIn: "1.8",
    removedIn: "1.16",
    replacement: "apps/v1",
    status: "removed"
  },
  {
    apiVersion: "apps/v1beta2",
    kind: "Deployment",
    deprecatedIn: "1.9",
    removedIn: "1.16",
    replacement: "apps/v1",
    status: "removed"
  },
  {
    apiVersion: "apps/v1beta1",
    kind: "StatefulSet",
    deprecatedIn: "1.8",
    removedIn: "1.16",
    replacement: "apps/v1",
    status: "removed"
  },
  {
    apiVersion: "apps/v1beta2",
    kind: "StatefulSet",
    deprecatedIn: "1.9",
    removedIn: "1.16",
    replacement: "apps/v1",
    status: "removed"
  },

  // Ingress / NetworkPolicy moved out of extensions.
  {
    apiVersion: "extensions/v1beta1",
    kind: "Ingress",
    deprecatedIn: "1.14",
    removedIn: "1.22",
    replacement: "networking.k8s.io/v1",
    status: "removed",
    notes: "v1 changed serviceName/servicePort to a service.name/service.port object and requires pathType."
  },
  {
    apiVersion: "networking.k8s.io/v1beta1",
    kind: "Ingress",
    deprecatedIn: "1.19",
    removedIn: "1.22",
    replacement: "networking.k8s.io/v1",
    status: "removed",
    notes: "Same as above — v1 backend shape + pathType requirement."
  },
  {
    apiVersion: "extensions/v1beta1",
    kind: "NetworkPolicy",
    deprecatedIn: "1.16",
    removedIn: "1.16",
    replacement: "networking.k8s.io/v1",
    status: "removed"
  },

  // RBAC moved out of v1beta1.
  {
    apiVersion: "rbac.authorization.k8s.io/v1beta1",
    kind: "Role",
    deprecatedIn: "1.17",
    removedIn: "1.22",
    replacement: "rbac.authorization.k8s.io/v1",
    status: "removed"
  },
  {
    apiVersion: "rbac.authorization.k8s.io/v1beta1",
    kind: "RoleBinding",
    deprecatedIn: "1.17",
    removedIn: "1.22",
    replacement: "rbac.authorization.k8s.io/v1",
    status: "removed"
  },
  {
    apiVersion: "rbac.authorization.k8s.io/v1beta1",
    kind: "ClusterRole",
    deprecatedIn: "1.17",
    removedIn: "1.22",
    replacement: "rbac.authorization.k8s.io/v1",
    status: "removed"
  },
  {
    apiVersion: "rbac.authorization.k8s.io/v1beta1",
    kind: "ClusterRoleBinding",
    deprecatedIn: "1.17",
    removedIn: "1.22",
    replacement: "rbac.authorization.k8s.io/v1",
    status: "removed"
  },

  // Batch / CronJob graduated.
  {
    apiVersion: "batch/v1beta1",
    kind: "CronJob",
    deprecatedIn: "1.21",
    removedIn: "1.25",
    replacement: "batch/v1",
    status: "removed"
  },

  // PSP — fully removed.
  {
    apiVersion: "policy/v1beta1",
    kind: "PodSecurityPolicy",
    deprecatedIn: "1.21",
    removedIn: "1.25",
    replacement: "(none — migrate to Pod Security Admission or a 3rd-party admission controller)",
    status: "removed"
  },
  {
    apiVersion: "policy/v1beta1",
    kind: "PodDisruptionBudget",
    deprecatedIn: "1.21",
    removedIn: "1.25",
    replacement: "policy/v1",
    status: "removed"
  },

  // HPA v2 graduated.
  {
    apiVersion: "autoscaling/v2beta1",
    kind: "HorizontalPodAutoscaler",
    deprecatedIn: "1.22",
    removedIn: "1.25",
    replacement: "autoscaling/v2",
    status: "removed"
  },
  {
    apiVersion: "autoscaling/v2beta2",
    kind: "HorizontalPodAutoscaler",
    deprecatedIn: "1.23",
    removedIn: "1.26",
    replacement: "autoscaling/v2",
    status: "removed"
  },

  // CertificateSigningRequest.
  {
    apiVersion: "certificates.k8s.io/v1beta1",
    kind: "CertificateSigningRequest",
    deprecatedIn: "1.19",
    removedIn: "1.22",
    replacement: "certificates.k8s.io/v1",
    status: "removed"
  },

  // Admission / API registration.
  {
    apiVersion: "admissionregistration.k8s.io/v1beta1",
    kind: "ValidatingWebhookConfiguration",
    deprecatedIn: "1.16",
    removedIn: "1.22",
    replacement: "admissionregistration.k8s.io/v1",
    status: "removed"
  },
  {
    apiVersion: "admissionregistration.k8s.io/v1beta1",
    kind: "MutatingWebhookConfiguration",
    deprecatedIn: "1.16",
    removedIn: "1.22",
    replacement: "admissionregistration.k8s.io/v1",
    status: "removed"
  },
  {
    apiVersion: "apiregistration.k8s.io/v1beta1",
    kind: "APIService",
    deprecatedIn: "1.19",
    removedIn: "1.22",
    replacement: "apiregistration.k8s.io/v1",
    status: "removed"
  },

  // CSI / storage.
  {
    apiVersion: "storage.k8s.io/v1beta1",
    kind: "CSIDriver",
    deprecatedIn: "1.19",
    removedIn: "1.22",
    replacement: "storage.k8s.io/v1",
    status: "removed"
  },
  {
    apiVersion: "storage.k8s.io/v1beta1",
    kind: "CSINode",
    deprecatedIn: "1.17",
    removedIn: "1.22",
    replacement: "storage.k8s.io/v1",
    status: "removed"
  },

  // FlowSchema / PriorityLevel.
  {
    apiVersion: "flowcontrol.apiserver.k8s.io/v1beta1",
    kind: "FlowSchema",
    deprecatedIn: "1.23",
    removedIn: "1.26",
    replacement: "flowcontrol.apiserver.k8s.io/v1beta3",
    status: "removed"
  },
  {
    apiVersion: "flowcontrol.apiserver.k8s.io/v1beta1",
    kind: "PriorityLevelConfiguration",
    deprecatedIn: "1.23",
    removedIn: "1.26",
    replacement: "flowcontrol.apiserver.k8s.io/v1beta3",
    status: "removed"
  }
];

/** Index for O(1) lookup. */
const INDEX = new Map<string, DeprecationEntry>();
for (const e of DEPRECATED_APIS) INDEX.set(`${e.apiVersion}/${e.kind}`, e);

export function lookupDeprecation(apiVersion: string, kind: string): DeprecationEntry | undefined {
  return INDEX.get(`${apiVersion}/${kind}`);
}
