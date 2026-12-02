import { describe, expect, it } from '@jest/globals';

import { computeWeeklyStreak } from '../streakEngine';

/**
 * Helper to create an ISO string pinned to local noon so calendar day tests
 * remain deterministic across any host timezone.
 */
function localNoonIso(year: number, month1Based: number, day: number): string {
  return new Date(year, month1Based - 1, day, 12, 0, 0).toISOString();
}

function localNoonDate(year: number, month1Based: number, day: number): Date {
  return new Date(year, month1Based - 1, day, 12, 0, 0);
}

describe('streakEngine', () => {
  it('calculates multi-week streaks across ISO week and year boundaries', () => {
    // ISO Week 52 of 2025 (Mon Dec 22 - Sun Dec 28)
    // ISO Week 1 of 2026 (Mon Dec 29 - Sun Jan 4)
    // ISO Week 2 of 2026 (Mon Jan 5 - Sun Jan 11)
    const completed = [
      localNoonIso(2025, 12, 22),
      localNoonIso(2025, 12, 23),
      localNoonIso(2025, 12, 25),
      localNoonIso(2025, 12, 26),

      localNoonIso(2025, 12, 29),
      localNoonIso(2025, 12, 30),
      localNoonIso(2026, 1, 1),
      localNoonIso(2026, 1, 2),

      localNoonIso(2026, 1, 5),
      localNoonIso(2026, 1, 6),
      localNoonIso(2026, 1, 8),
      localNoonIso(2026, 1, 9),
    ];

    const now = localNoonDate(2026, 1, 9); // Friday Jan 9, 2026
    const snapshot = computeWeeklyStreak(completed, [], 4, now);

    expect(snapshot.completedThisWeek).toBe(4);
    expect(snapshot.weeklyGoal).toBe(4);
    expect(snapshot.currentStreakWeeks).toBe(3);
    expect(snapshot.status).toBe('completed');
  });

  it('preserves multi-week streak when a missed week is protected by a recovery shield', () => {
    // Week 1 (Mar 2-8): 4 workouts
    // Week 2 (Mar 9-15): 0 workouts, 1 recovery shield
    // Week 3 (Mar 16-22): 2 workouts so far on Wed Mar 18
    const completed = [
      localNoonIso(2026, 3, 2),
      localNoonIso(2026, 3, 3),
      localNoonIso(2026, 3, 5),
      localNoonIso(2026, 3, 6),

      localNoonIso(2026, 3, 16),
      localNoonIso(2026, 3, 17),
    ];
    const shields = [localNoonIso(2026, 3, 12)];
    const now = localNoonDate(2026, 3, 18); // Wednesday (5 days left: Wed..Sun)

    const snapshot = computeWeeklyStreak(completed, shields, 4, now);
    // Prior 2 weeks both qualify (1 via 4 sessions, 1 via shield); current week has 2/4
    expect(snapshot.currentStreakWeeks).toBe(2);
    expect(snapshot.shieldsUsedThisWeek).toBe(0);
    expect(snapshot.status).toBe('on_track');

    // Recovery shield in current week marks current week completed & preserves streak
    const withCurrentShield = computeWeeklyStreak(
      completed,
      [...shields, localNoonIso(2026, 3, 18)],
      4,
      now
    );
    expect(withCurrentShield.shieldsUsedThisWeek).toBe(1);
    expect(withCurrentShield.status).toBe('completed');
    expect(withCurrentShield.currentStreakWeeks).toBe(3);
  });

  it('returns completed, on_track, at_risk, and broken statuses accurately', () => {
    // Reference week: Mon Mar 16 .. Sun Mar 22, 2026
    // Monday Mar 16: 0/4 done, 7 days left -> on_track
    expect(
      computeWeeklyStreak([], [], 4, localNoonDate(2026, 3, 16)).status
    ).toBe('on_track');

    // Thursday Mar 19 (isoWeekday=4, remainingDays=4): 0/4 done -> missing=4 === remaining=4 -> at_risk
    expect(
      computeWeeklyStreak([], [], 4, localNoonDate(2026, 3, 19)).status
    ).toBe('at_risk');

    // Saturday Mar 21 (isoWeekday=6): 3/4 done -> todayIsoWeekday >= 6 -> at_risk
    expect(
      computeWeeklyStreak(
        [
          localNoonIso(2026, 3, 16),
          localNoonIso(2026, 3, 17),
          localNoonIso(2026, 3, 19),
        ],
        [],
        4,
        localNoonDate(2026, 3, 21)
      ).status
    ).toBe('at_risk');

    // Friday Mar 20 (isoWeekday=5, remainingDays=3): 0/4 done -> missing=4 > remaining=3 -> broken
    expect(
      computeWeeklyStreak([], [], 4, localNoonDate(2026, 3, 20)).status
    ).toBe('broken');

    // Friday Mar 20: 4/4 done -> completed
    expect(
      computeWeeklyStreak(
        [
          localNoonIso(2026, 3, 16),
          localNoonIso(2026, 3, 17),
          localNoonIso(2026, 3, 19),
          localNoonIso(2026, 3, 20),
        ],
        [],
        4,
        localNoonDate(2026, 3, 20)
      ).status
    ).toBe('completed');
  });

  it('produces the 4 canonical week stamps (SEG A, TER B, QUI A, SEX B) and nextRecommendedCode', () => {
    // Trained on Mon Mar 16 and Wed Mar 18 (off-schedule day fills TER B)
    const completed = [
      localNoonIso(2026, 3, 16),
      localNoonIso(2026, 3, 18),
    ];

    const onThu = computeWeeklyStreak(
      completed,
      [],
      4,
      localNoonDate(2026, 3, 19)
    );
    expect(onThu.weekStamps).toEqual([
      { key: 'SEG', dayIso: 1, label: 'A', done: true, isToday: false },
      { key: 'TER', dayIso: 2, label: 'B', done: true, isToday: false },
      { key: 'QUI', dayIso: 4, label: 'A', done: false, isToday: true },
      { key: 'SEX', dayIso: 5, label: 'B', done: false, isToday: false },
    ]);
    expect(onThu.nextRecommendedCode).toBe('A');

    // Tuesday recommends B; Wednesday with odd completedThisWeek recommends B, even recommends A
    expect(
      computeWeeklyStreak([], [], 4, localNoonDate(2026, 3, 17))
        .nextRecommendedCode
    ).toBe('B');
    expect(
      computeWeeklyStreak(
        [localNoonIso(2026, 3, 16)],
        [],
        4,
        localNoonDate(2026, 3, 18)
      ).nextRecommendedCode
    ).toBe('B');
    expect(
      computeWeeklyStreak(completed, [], 4, localNoonDate(2026, 3, 18))
        .nextRecommendedCode
    ).toBe('A');
  });
});
