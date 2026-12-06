export function isSyntheticReviewMode(value: unknown): boolean {
  return String(value ?? "").toLowerCase() === "true";
}

export function shouldFetchPollingApi(syntheticMode: boolean, apiBase: string): boolean {
  return !syntheticMode && Boolean(apiBase);
}

export function canSubmitAnalystQuestion(
  syntheticMode: boolean,
  apiBase: string,
  pollLoad: string,
  publicPollCount: number,
): boolean {
  return !syntheticMode && Boolean(apiBase) && pollLoad === "ready" && publicPollCount > 0;
}
