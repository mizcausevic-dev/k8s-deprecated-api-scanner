import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import { lookupDeprecation } from "./catalog.js";
import type { ManifestDoc, ScanFinding, ScanOptions, ScanReport } from "./types.js";

/**
 * Minimal multi-document YAML splitter — handles the `---` separator and
 * `apiVersion: ...` / `kind: ...` lines without taking a yaml-parser dep.
 * This is intentionally tiny: we don't need full YAML parsing to spot the
 * `apiVersion` / `kind` lines that determine a doc's deprecation status.
 */
export function splitYamlDocs(text: string): string[] {
  // Strip BOM (U+FEFF), split on `^---$` markers.
  const cleaned = text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
  const docs = cleaned.split(/^---\s*$/m);
  return docs.map((d) => d.trim()).filter((d) => d.length > 0);
}

/** Best-effort minimal YAML inspector — reads only the top-level scalars we need. */
export function inspectDoc(text: string): ManifestDoc {
  const out: ManifestDoc = {};
  const metadata: { name?: string; namespace?: string } = {};
  let inMetadata = false;
  let metadataIndent = -1;

  for (const rawLine of text.split(/\r?\n/)) {
    if (rawLine.startsWith("#")) continue;
    const line = rawLine.replace(/\s+#.*$/, "");
    const m = /^(\s*)([A-Za-z][A-Za-z0-9_-]*):\s*(.*)$/.exec(line);
    if (!m) continue;
    const indent = m[1].length;
    const key = m[2];
    const value = m[3].trim();
    if (indent === 0) {
      inMetadata = false;
      metadataIndent = -1;
      if (key === "apiVersion") out.apiVersion = stripQuotes(value);
      else if (key === "kind") out.kind = stripQuotes(value);
      else if (key === "metadata") {
        inMetadata = true;
        metadataIndent = 0;
      }
    } else if (inMetadata && indent > metadataIndent) {
      if (key === "name" && metadata.name === undefined) metadata.name = stripQuotes(value);
      else if (key === "namespace" && metadata.namespace === undefined) metadata.namespace = stripQuotes(value);
    } else if (inMetadata) {
      // Dedent — we left the metadata block.
      inMetadata = false;
    }
  }
  if (metadata.name || metadata.namespace) out.metadata = metadata;
  return out;
}

function stripQuotes(v: string): string {
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1);
  }
  return v;
}

/** Walk a directory recursively and return absolute paths to `.yaml` / `.yml` files. */
export function listManifestFiles(root: string, skip: string[] = []): string[] {
  const out: string[] = [];
  const visit = (dir: string): void => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      const st = statSync(full);
      if (skip.some((s) => full.includes(s))) continue;
      if (st.isDirectory()) visit(full);
      else if (/\.ya?ml$/i.test(entry)) out.push(full);
    }
  };
  visit(root);
  return out.sort();
}

export function scan(root: string, opts: ScanOptions = {}): ScanReport {
  const generatedAt = opts.now ?? new Date().toISOString();
  const files = listManifestFiles(root, opts.skip);
  const findings: ScanFinding[] = [];
  let documents = 0;

  for (const file of files) {
    const text = readFileSync(file, "utf8");
    const docs = splitYamlDocs(text);
    docs.forEach((docText, idx) => {
      documents += 1;
      const doc = inspectDoc(docText);
      if (!doc.apiVersion || !doc.kind) return;
      const dep = lookupDeprecation(doc.apiVersion, doc.kind);
      if (!dep) return;
      const f: ScanFinding = {
        source: docs.length > 1 ? `${file}:${idx}` : file,
        apiVersion: doc.apiVersion,
        kind: doc.kind,
        replacement: dep.replacement,
        deprecatedIn: dep.deprecatedIn,
        severity: dep.status === "removed" ? "high" : "medium"
      };
      if (dep.removedIn) f.removedIn = dep.removedIn;
      if (doc.metadata?.name) f.name = doc.metadata.name;
      if (doc.metadata?.namespace) f.namespace = doc.metadata.namespace;
      if (dep.notes) f.notes = dep.notes;
      findings.push(f);
    });
  }

  return {
    generatedAt,
    files: files.length,
    documents,
    findings,
    ok: !findings.some((f) => f.severity === "high")
  };
}
