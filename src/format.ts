import type { FindingSeverity, ScanReport } from "./types.js";

const LABEL: Record<FindingSeverity, string> = { high: "🔴 removed", medium: "🟠 deprecated" };
const RANK: Record<FindingSeverity, number> = { high: 0, medium: 1 };

export function toMarkdown(report: ScanReport): string {
  const lines: string[] = [];
  lines.push(report.ok ? `# K8s deprecated-API scan ✅` : `# K8s deprecated-API scan ❌`);
  lines.push(``);
  lines.push(`Generated: \`${report.generatedAt}\``);
  lines.push(``);
  lines.push(`Files: **${report.files}** · Documents: **${report.documents}** · Findings: **${report.findings.length}**`);
  if (report.findings.length === 0) {
    lines.push(``);
    lines.push(`No deprecated APIs found.`);
    return lines.join("\n");
  }
  const ranked = [...report.findings].sort(
    (a, b) => RANK[a.severity] - RANK[b.severity] || a.source.localeCompare(b.source)
  );
  lines.push(``);
  lines.push(`| status | apiVersion / kind | resource | replacement | deprecated → removed | source |`);
  lines.push(`|---|---|---|---|---|---|`);
  for (const f of ranked) {
    const name = [f.namespace, f.name].filter(Boolean).join("/") || "—";
    const window = f.removedIn ? `${f.deprecatedIn} → ${f.removedIn}` : `${f.deprecatedIn} →`;
    lines.push(
      `| ${LABEL[f.severity]} | \`${f.apiVersion}\` / \`${f.kind}\` | ${name} | \`${f.replacement}\` | ${window} | \`${f.source}\` |`
    );
  }
  return lines.join("\n");
}

export function toSummary(report: ScanReport): string {
  const high = report.findings.filter((f) => f.severity === "high").length;
  const med = report.findings.filter((f) => f.severity === "medium").length;
  return `${report.files} file${report.files === 1 ? "" : "s"} · ${report.documents} docs · ${high} removed · ${med} deprecated (${report.ok ? "ok" : "fail"})`;
}
