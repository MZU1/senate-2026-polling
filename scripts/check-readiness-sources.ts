import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { ELECTION_2028_READINESS } from "../config/election-readiness";
import { POLLING_SOURCES_2028 } from "../config/polling-sources";
import { STATE_ELECTION_AUTHORITIES } from "../config/state-election-authorities";

export type SourceHealthStatus =
  | "reachable"
  | "restricted"
  | "not_found"
  | "server_error"
  | "unexpected_status"
  | "network_error";

export interface ReadinessSourceTarget {
  url: string;
  authorities: string[];
  gateIds: string[];
  electionIds: string[];
  sourceIds: string[];
}

export interface ReadinessSourceResult extends ReadinessSourceTarget {
  status: SourceHealthStatus;
  httpStatus: number | null;
  finalUrl: string | null;
  contentType: string | null;
  checkedAt: string;
  error?: string;
}

export function buildSourceTargets(): ReadinessSourceTarget[] {
  const targets = new Map<string, ReadinessSourceTarget>();
  for (const gate of ELECTION_2028_READINESS) {
    for (const authority of gate.authorities) {
      const current = targets.get(authority.url) ?? {
        url: authority.url,
        authorities: [],
        gateIds: [],
        electionIds: [],
        sourceIds: [],
      };
      if (!current.authorities.includes(authority.name)) current.authorities.push(authority.name);
      if (!current.gateIds.includes(gate.id)) current.gateIds.push(gate.id);
      if (!current.electionIds.includes(gate.electionId)) current.electionIds.push(gate.electionId);
      targets.set(authority.url, current);
    }
  }
  for (const authority of STATE_ELECTION_AUTHORITIES) {
    const current = targets.get(authority.url) ?? {
      url: authority.url,
      authorities: [],
      gateIds: [],
      electionIds: [],
      sourceIds: [],
    };
    if (!current.authorities.includes(authority.office)) current.authorities.push(authority.office);
    const sourceId = `state-authority:${authority.abbreviation}`;
    if (!current.sourceIds.includes(sourceId)) current.sourceIds.push(sourceId);
    targets.set(authority.url, current);
  }
  for (const source of POLLING_SOURCES_2028) {
    const current = targets.get(source.url) ?? {
      url: source.url,
      authorities: [],
      gateIds: [],
      electionIds: [],
      sourceIds: [],
    };
    if (!current.authorities.includes(source.name)) current.authorities.push(source.name);
    if (!current.sourceIds.includes(source.id)) current.sourceIds.push(source.id);
    targets.set(source.url, current);
  }
  return [...targets.values()].sort((a, b) => a.url.localeCompare(b.url));
}

export function classifySourceStatus(status: number): SourceHealthStatus {
  if (status >= 200 && status < 300) return "reachable";
  if (status === 401 || status === 403 || status === 429) return "restricted";
  if (status === 404 || status === 410) return "not_found";
  if (status >= 500) return "server_error";
  return "unexpected_status";
}

async function requestSource(url: string): Promise<Response> {
  const headers = { "user-agent": "US-Election-Center-Source-Health/1.0 (+https://github.com/MZU1/senate-2026-polling)" };
  let response = await fetch(url, {
    method: "HEAD",
    redirect: "follow",
    headers,
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 405 || response.status === 501) {
    response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      headers: { ...headers, range: "bytes=0-0" },
      signal: AbortSignal.timeout(15000),
    });
  }
  return response;
}

export async function checkReadinessSource(
  target: ReadinessSourceTarget,
  checkedAt = new Date().toISOString(),
): Promise<ReadinessSourceResult> {
  try {
    const response = await requestSource(target.url);
    const result: ReadinessSourceResult = {
      ...target,
      status: classifySourceStatus(response.status),
      httpStatus: response.status,
      finalUrl: response.url || target.url,
      contentType: response.headers.get("content-type"),
      checkedAt,
    };
    if (response.body) await response.body.cancel().catch(() => undefined);
    return result;
  } catch (error) {
    return {
      ...target,
      status: "network_error",
      httpStatus: null,
      finalUrl: null,
      contentType: null,
      checkedAt,
      error: error instanceof Error ? error.message : "Unknown network error",
    };
  }
}

export async function buildReadinessSourceReport(
  checkedAt = new Date().toISOString(),
): Promise<{
  checkedAt: string;
  scope: string;
  totalSources: number;
  summary: Record<SourceHealthStatus, number>;
  sources: ReadinessSourceResult[];
}> {
  const targets = buildSourceTargets();
  const sources = await Promise.all(targets.map(target => checkReadinessSource(target, checkedAt)));
  const statuses: SourceHealthStatus[] = [
    "reachable", "restricted", "not_found", "server_error", "unexpected_status", "network_error",
  ];
  const summary = Object.fromEntries(statuses.map(status => [
    status, sources.filter(source => source.status === status).length,
  ])) as Record<SourceHealthStatus, number>;
  return {
    checkedAt,
    scope: "HTTP link reachability only for official election-readiness, state-authority and polling-source register URLs. This report does not verify page contents, 2028 data publication, source freshness, licensing, or poll accuracy.",
    totalSources: sources.length,
    summary,
    sources,
  };
}

async function main(): Promise<void> {
  const outputPath = resolve(process.argv[2] ?? "artifacts/readiness-source-health.json");
  const report = await buildReadinessSourceReport();
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, JSON.stringify(report, null, 2) + "\n", "utf8");
  console.log(`Checked ${report.totalSources} unique election-readiness, state-authority and polling-source URLs.`);
  console.log(JSON.stringify(report.summary));
  console.log(`Wrote ${outputPath}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
