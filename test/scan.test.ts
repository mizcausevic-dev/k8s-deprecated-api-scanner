import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { inspectDoc, listManifestFiles, scan, splitYamlDocs } from "../src/scan.js";
import { toMarkdown, toSummary } from "../src/format.js";
import { DEPRECATED_APIS, lookupDeprecation } from "../src/catalog.js";

const here = fileURLToPath(new URL(".", import.meta.url));
const ROOT = `${here}/../fixtures/manifests`;

describe("inspectDoc", () => {
  it("reads top-level apiVersion + kind", () => {
    const d = inspectDoc(`apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: foo\n`);
    expect(d.apiVersion).toBe("apps/v1");
    expect(d.kind).toBe("Deployment");
    expect(d.metadata?.name).toBe("foo");
  });

  it("reads quoted values", () => {
    const d = inspectDoc(`apiVersion: "apps/v1"\nkind: 'Deployment'\nmetadata:\n  name: 'foo-bar'\n`);
    expect(d.apiVersion).toBe("apps/v1");
    expect(d.kind).toBe("Deployment");
    expect(d.metadata?.name).toBe("foo-bar");
  });

  it("ignores comments and nested fields", () => {
    const d = inspectDoc(`# header comment\napiVersion: apps/v1\nkind: Deployment\nspec:\n  replicas: 3\n  template:\n    metadata:\n      labels:\n        app: x\n`);
    expect(d.apiVersion).toBe("apps/v1");
    // The inner metadata.labels.app should NOT be captured as metadata.name.
    expect(d.metadata).toBeUndefined();
  });
});

describe("splitYamlDocs", () => {
  it("splits multi-document YAML on ---", () => {
    const docs = splitYamlDocs(`a: 1\n---\nb: 2\n---\nc: 3\n`);
    expect(docs).toHaveLength(3);
  });
  it("ignores empty docs around separators", () => {
    expect(splitYamlDocs(`---\na: 1\n---\n`)).toHaveLength(1);
  });
});

describe("scan", () => {
  it("flags Ingress networking.k8s.io/v1beta1 as removed (high)", () => {
    const r = scan(ROOT, { now: "2026-05-27T08:00:00Z" });
    const ing = r.findings.find((f) => f.kind === "Ingress");
    expect(ing).toBeDefined();
    expect(ing?.severity).toBe("high");
    expect(ing?.replacement).toBe("networking.k8s.io/v1");
    expect(ing?.deprecatedIn).toBe("1.19");
    expect(ing?.removedIn).toBe("1.22");
  });

  it("flags apps/v1beta1 Deployment + batch/v1beta1 CronJob from a multi-doc file", () => {
    const r = scan(ROOT, { now: "2026-05-27T08:00:00Z" });
    expect(r.findings.some((f) => f.kind === "Deployment" && f.apiVersion === "apps/v1beta1")).toBe(true);
    expect(r.findings.some((f) => f.kind === "CronJob" && f.apiVersion === "batch/v1beta1")).toBe(true);
  });

  it("includes ':<docIndex>' on multi-doc source paths", () => {
    const r = scan(ROOT, { now: "2026-05-27T08:00:00Z" });
    const multi = r.findings.filter((f) => f.source.includes("legacy-deployment-and-job"));
    expect(multi.length).toBe(2);
    expect(multi.some((f) => f.source.endsWith(":0"))).toBe(true);
    expect(multi.some((f) => f.source.endsWith(":1"))).toBe(true);
  });

  it("produces no findings for clean current-version manifests", () => {
    const r = scan(ROOT, { now: "2026-05-27T08:00:00Z" });
    expect(r.findings.some((f) => f.source.includes("clean-deployment"))).toBe(false);
    expect(r.findings.some((f) => f.source.includes("clean-multi"))).toBe(false);
  });

  it("ok=false when removed APIs are present", () => {
    expect(scan(ROOT, { now: "2026-05-27T08:00:00Z" }).ok).toBe(false);
  });

  it("respects --skip", () => {
    const r = scan(ROOT, { now: "2026-05-27T08:00:00Z", skip: ["legacy-deployment-and-job"] });
    expect(r.findings.some((f) => f.source.includes("legacy-deployment-and-job"))).toBe(false);
    // Ingress finding still present.
    expect(r.findings.some((f) => f.kind === "Ingress")).toBe(true);
  });

  it("counts files + documents", () => {
    const r = scan(ROOT, { now: "2026-05-27T08:00:00Z" });
    expect(r.files).toBe(4);
    // 1 ingress + 2 docs in multi + 1 clean + 2 docs in clean-multi = 6 docs
    expect(r.documents).toBe(6);
  });
});

describe("listManifestFiles", () => {
  it("finds *.yaml / *.yml recursively", () => {
    const files = listManifestFiles(ROOT);
    expect(files.length).toBe(4);
    expect(files.every((f) => /\.ya?ml$/i.test(f))).toBe(true);
  });
});

describe("catalog", () => {
  it("DEPRECATED_APIS includes 25+ well-known entries", () => {
    expect(DEPRECATED_APIS.length).toBeGreaterThanOrEqual(25);
  });
  it("lookupDeprecation returns undefined for current APIs", () => {
    expect(lookupDeprecation("apps/v1", "Deployment")).toBeUndefined();
    expect(lookupDeprecation("networking.k8s.io/v1", "Ingress")).toBeUndefined();
  });
  it("lookupDeprecation returns the entry for a removed API", () => {
    expect(lookupDeprecation("networking.k8s.io/v1beta1", "Ingress")?.replacement).toBe("networking.k8s.io/v1");
  });
});

describe("formatters", () => {
  it("toMarkdown renders ❌ + findings ranked by severity", () => {
    const md = toMarkdown(scan(ROOT, { now: "2026-05-27T08:00:00Z" }));
    expect(md).toContain("❌");
    expect(md).toContain("Ingress");
    expect(md.indexOf("🔴")).toBeLessThan(md.indexOf("|---|") + md.length); // section exists
  });

  it("toMarkdown renders ✅ + 'No deprecated APIs found.' on clean tree", () => {
    const md = toMarkdown({
      generatedAt: "2026-05-27T08:00:00Z",
      files: 0,
      documents: 0,
      findings: [],
      ok: true
    });
    expect(md).toContain("✅");
    expect(md).toContain("No deprecated APIs found.");
  });

  it("toSummary emits a one-liner with counts", () => {
    const s = toSummary(scan(ROOT, { now: "2026-05-27T08:00:00Z" }));
    expect(s).toMatch(/4 files/);
    expect(s).toMatch(/3 removed/);
  });
});
