export { scan, splitYamlDocs, inspectDoc, listManifestFiles } from "./scan.js";
export { toMarkdown, toSummary } from "./format.js";
export { DEPRECATED_APIS, lookupDeprecation } from "./catalog.js";
export type {
  DeprecationEntry,
  DeprecationStatus,
  FindingSeverity,
  ManifestDoc,
  ScanFinding,
  ScanOptions,
  ScanReport
} from "./types.js";
