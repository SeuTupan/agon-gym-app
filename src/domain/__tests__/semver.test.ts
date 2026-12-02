import { describe, expect, it } from '@jest/globals';

import { compareSemver, isNewerVersion, parseSemver } from '../semver';

describe('semver', () => {
  describe('parseSemver', () => {
    it('parses valid semver strings with optional v prefix and pre-release suffix', () => {
      expect(parseSemver('v1.2.3')).toEqual({ major: 1, minor: 2, patch: 3 });
      expect(parseSemver('1.0.0')).toEqual({ major: 1, minor: 0, patch: 0 });
      expect(parseSemver('v2.1.0-beta.1')).toEqual({
        major: 2,
        minor: 1,
        patch: 0,
      });
      expect(parseSemver(' 1.4 ')).toEqual({ major: 1, minor: 4, patch: 0 });
    });

    it('returns null for invalid semver strings', () => {
      expect(parseSemver('')).toBeNull();
      expect(parseSemver('invalid')).toBeNull();
      expect(parseSemver('v1')).toBeNull();
      expect(parseSemver('1.2.3.4')).toBeNull();
      expect(parseSemver('v1.2.x')).toBeNull();
    });
  });

  describe('compareSemver and isNewerVersion', () => {
    it('compares major, minor, and patch increments accurately', () => {
      expect(compareSemver('v1.0.1', '1.0.0')).toBe(1);
      expect(compareSemver('v1.1.0', 'v1.0.9')).toBe(1);
      expect(compareSemver('v2.0.0', 'v1.9.9')).toBe(1);
      expect(compareSemver('1.0.0', 'v1.0.0')).toBe(0);
      expect(compareSemver('1.0.0', 'v1.0.1')).toBe(-1);
    });

    it('returns true only when latestTag is strictly newer than currentVersion', () => {
      expect(isNewerVersion('v1.0.1', '1.0.0')).toBe(true);
      expect(isNewerVersion('v1.1.0', 'v1.0.9')).toBe(true);
      expect(isNewerVersion('v2.0.0', 'v1.9.9')).toBe(true);

      expect(isNewerVersion('v1.0.0', '1.0.0')).toBe(false);
      expect(isNewerVersion('1.0.0', 'v1.0.1')).toBe(false);
      expect(isNewerVersion('v1.0.9', 'v1.1.0')).toBe(false);
      expect(isNewerVersion('bad-tag', '1.0.0')).toBe(false);
    });
  });
});
