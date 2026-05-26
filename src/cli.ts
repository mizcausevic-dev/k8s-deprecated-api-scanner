#!/usr/bin/env node
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { scan } from "./scan.js";
import { toMarkdown, toSummary } from "./format.js";

type Format = "json" | "markdown" | "summary";

interface Args {
  dir?: string;
  format: Format;
  skip: string[];
  failOnRemoved: boolean;
  failOnAny: boolean;
  out?: string;
  help: boolean;
}

const FORMATS: Format[] = ["json", "markdown", "summary"];

function parseArgs(argv: string[]): Args {
  const args: Args = { format: "json", skip: [], failOnRemoved: false, failOnAny: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") args.help = true;
    else if (a === "--format") {
      const v = argv[++i] as Format;
      if (!FORMATS.includes(v)) throw new Error(`--format must be one of: ${FORMATS.join(", ")}`);
      args.format = v;
    } else if (a === "--skip") {
      const v = argv[++i];
      if (v) args.skip.push(...v.split(",").map((s) => s.trim()).filter(Boolean));
    } else if (a === "--fail-on-removed") args.failOnRemoved = true;
    else if (a === "--fail-on-any") args.failOnAny = true;
    else if (a === "--out") args.out = argv[++i];
    else if (!a.startsWith("-")) args.dir = a;
    else throw new Error(`Unknown option: ${a}`);
  }
  return args;
}

const HELP = `k8s-deprecated-api-scanner — scan a directory of K8s YAML manifests for deprecated / removed apiVersion usage

Usage:
  k8s-deprecated-api-scanner <manifests-dir>
      [--format json|markdown|summary]
      [--skip path-substring,path-substring]
      [--fail-on-removed] [--fail-on-any]
      [--out FILE]

Walks <manifests-dir> recursively, inspects every *.yaml / *.yml file
(multi-doc supported), and reports any \`apiVersion/kind\` that's been
deprecated or removed upstream. Each finding includes the replacement
apiVersion and the K8s version window.

Exit codes:
  0 — clean (or only deprecated findings and --fail-on-removed/--fail-on-any not set)
  1 — high-severity (removed) finding AND --fail-on-removed set, OR any finding AND --fail-on-any set
  2 — usage / I/O error`;

export function run(argv: string[]): number {
  let args: Args;
  try {
    args = parseArgs(argv);
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    return 2;
  }
  if (args.help || !args.dir) {
    process.stdout.write(`${HELP}\n`);
    return args.help ? 0 : 2;
  }

  let report;
  try {
    report = scan(args.dir, { skip: args.skip });
  } catch (e) {
    process.stderr.write(`error scanning ${args.dir}: ${(e as Error).message}\n`);
    return 2;
  }

  let out: string;
  if (args.format === "json") out = JSON.stringify(report, null, 2);
  else if (args.format === "markdown") out = toMarkdown(report);
  else out = toSummary(report);

  if (args.out) writeFileSync(args.out, `${out}\n`, "utf8");
  else process.stdout.write(`${out}\n`);

  if (args.failOnAny && report.findings.length > 0) return 1;
  if (args.failOnRemoved && !report.ok) return 1;
  return 0;
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  try {
    process.exit(run(process.argv.slice(2)));
  } catch (e) {
    process.stderr.write(`fatal: ${(e as Error).message}\n`);
    process.exit(2);
  }
}
