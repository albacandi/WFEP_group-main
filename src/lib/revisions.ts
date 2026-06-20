/** Revision policy helpers */

export const REVISION_TIERS = {
  basic: 2,
  standard: 4,
  premium: 6,
  unlimited: -1,
} as const;

export const EXTRA_REVISION_FEE = 75;

export function getRevisionLimitFromPackage(revisions: number, tier?: string | null): number {
  if (tier === "premium" && revisions >= 6) return revisions;
  if (tier === "unlimited" || revisions === -1) return -1;
  return revisions;
}

export function getRemainingRevisions(
  limit: number,
  used: number,
  extra: number = 0
): number {
  if (limit === -1) return -1;
  const total = limit + extra;
  return Math.max(0, total - used);
}

export function isRevisionLow(remaining: number, limit: number): boolean {
  if (limit === -1 || remaining === -1) return false;
  return remaining <= 1 && remaining > 0;
}

export function isRevisionExhausted(remaining: number): boolean {
  return remaining === 0;
}

export function canRequestRevision(remaining: number): boolean {
  return remaining === -1 || remaining > 0;
}
