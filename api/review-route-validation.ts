export function isValidPollReviewId(value: string): boolean {
  return /^[A-Za-z0-9_-]{1,128}$/.test(value);
}

export function isValidGrokClaimReviewId(value: string): boolean {
  return /^[1-9]\d{0,11}$/.test(value);
}
