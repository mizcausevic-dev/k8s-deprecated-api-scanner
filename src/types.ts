// Public types for the deprecated-API scanner.
export type { DeprecationEntry, DeprecationStatus } from "./catalog.js";

export type FindingSeverity = "high" | "medium";

export interface ManifestDoc {
  apiVersion?: string;
  kind?: string;
  metadata?: { name?: string; namespace?: string };
  [key: string]: unknown;
}

export interface ScanFinding {
  /** "<path>:<docIndex>" — path within the scan root, plus the YAML document index for multi-doc files. */
  source: string;
  apiVersion: string;
  kind: string;
  name?: string;
  namespace?: string;
  /** Recommended replacement apiVersion. */
  replacement: string;
  /** K8s version this was deprecated in. */
  deprecatedIn: string;
  /** K8s version this was removed in (undefined when still only deprecated). */
  removedIn?: string;
  severity: FindingSeverity;
  notes?: string;
}

export interface ScanReport {
  generatedAt: string;
  /** Total YAML documents (across multi-doc files) parsed. */
  documents: number;
  /** Files inspected. */
  files: number;
  findings: ScanFinding[];
  /** True iff no `high` severity findings. */
  ok: boolean;
}

export interface ScanOptions {
  /** "Now" used for the generatedAt timestamp; defaults to system clock. */
  now?: string;
  /** Skip files whose paths match these substrings. */
  skip?: string[];
}
