export interface SemverParts {
  major: number;
  minor: number;
  patch: number;
}

/**
 * Parses a semver string (with optional leading 'v' and optional pre-release suffix)
 * into numeric { major, minor, patch } parts.
 */
export function parseSemver(raw: string): SemverParts | null {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/^v/i, '').split('-')[0] ?? '';
  const match = /^(\d+)\.(\d+)(?:\.(\d+))?$/.exec(cleaned);
  if (!match) return null;
  return {
    major: Number.parseInt(match[1] ?? '0', 10),
    minor: Number.parseInt(match[2] ?? '0', 10),
    patch: Number.parseInt(match[3] ?? '0', 10),
  };
}

/**
 * Compares two semver strings.
 * Returns 1 if a > b, -1 if a < b, 0 if equal (or unparseable).
 */
export function compareSemver(a: string, b: string): -1 | 0 | 1 {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb) return 0;

  if (pa.major !== pb.major) return pa.major > pb.major ? 1 : -1;
  if (pa.minor !== pb.minor) return pa.minor > pb.minor ? 1 : -1;
  if (pa.patch !== pb.patch) return pa.patch > pb.patch ? 1 : -1;
  return 0;
}

/**
 * Returns true strictly when `latestTag` is a higher semver than `currentVersion`.
 */
export function isNewerVersion(
  latestTag: string,
  currentVersion: string
): boolean {
  return compareSemver(latestTag, currentVersion) === 1;
}
