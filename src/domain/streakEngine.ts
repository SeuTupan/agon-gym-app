import type { StreakSnapshot, StreakStatus, WeekStamp } from './types';

const MS_PER_DAY = 86_400_000;

/**
 * Returns local calendar date key 'YYYY-MM-DD' without UTC shift glitches.
 */
function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns ISO weekday: 1 (Mon) ... 7 (Sun).
 */
function getIsoWeekday(date: Date): number {
  const jsDay = date.getDay();
  return jsDay === 0 ? 7 : jsDay;
}

/**
 * Returns Monday 00:00:00 local time for the ISO week containing `date`.
 */
function startOfIsoWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = getIsoWeekday(d) - 1;
  d.setDate(d.getDate() - offset);
  return d;
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * MS_PER_DAY);
}

/**
 * Computes weekly streak ("Chama da Torre"), current week stamps (SEG/TER/QUI/SEX),
 * recovery shield support, and At-Risk status.
 */
export function computeWeeklyStreak(
  completedDatesIso: string[],
  recoveryShieldDatesIso: string[] = [],
  weeklyGoal = 4,
  now: Date = new Date()
): StreakSnapshot {
  const safeGoal = Math.max(1, Math.min(7, weeklyGoal));
  const currentWeekStart = startOfIsoWeek(now);
  const currentWeekEnd = addDays(currentWeekStart, 7);
  const todayIsoWeekday = getIsoWeekday(now);

  // Deduplicate completed sessions by calendar day so two logs on the same day count cleanly
  const completedDaySet = new Set<string>();
  const completedDatesByWeek = new Map<string, Set<string>>();

  for (const iso of completedDatesIso) {
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) continue;
    const dayKey = toDateKey(parsed);
    completedDaySet.add(dayKey);
    const wkKey = toDateKey(startOfIsoWeek(parsed));
    let wkSet = completedDatesByWeek.get(wkKey);
    if (!wkSet) {
      wkSet = new Set<string>();
      completedDatesByWeek.set(wkKey, wkSet);
    }
    wkSet.add(dayKey);
  }

  const shieldWeeks = new Map<string, number>();
  for (const iso of recoveryShieldDatesIso) {
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) continue;
    const wkKey = toDateKey(startOfIsoWeek(parsed));
    shieldWeeks.set(wkKey, (shieldWeeks.get(wkKey) ?? 0) + 1);
  }

  const currentWkKey = toDateKey(currentWeekStart);
  const thisWeekDays = completedDatesByWeek.get(currentWkKey) ?? new Set<string>();
  const shieldsUsedThisWeek = shieldWeeks.get(currentWkKey) ?? 0;
  const completedThisWeek = thisWeekDays.size;

  // Count consecutive prior weeks meeting weeklyGoal (or protected by a shield)
  let streakWeeks = completedThisWeek >= safeGoal || shieldsUsedThisWeek > 0 ? 1 : 0;
  let cursorWeek = addDays(currentWeekStart, -7);

  for (let i = 0; i < 104; i += 1) {
    const wkKey = toDateKey(cursorWeek);
    const count = completedDatesByWeek.get(wkKey)?.size ?? 0;
    const shielded = (shieldWeeks.get(wkKey) ?? 0) > 0;
    if (count >= safeGoal || shielded) {
      streakWeeks += 1;
      cursorWeek = addDays(cursorWeek, -7);
    } else {
      break;
    }
  }

  // Remaining days in current week including today
  const remainingDaysInWeek = 7 - todayIsoWeekday + 1;
  const missingSessions = Math.max(0, safeGoal - completedThisWeek);

  let status: StreakStatus;
  if (completedThisWeek >= safeGoal || shieldsUsedThisWeek > 0) {
    status = 'completed';
  } else if (missingSessions > remainingDaysInWeek) {
    status = 'broken';
  } else if (missingSessions === remainingDaysInWeek || todayIsoWeekday >= 6) {
    status = 'at_risk';
  } else {
    status = 'on_track';
  }

  // Build the 4 canonical Anterior/Posterior stamps (SEG A, TER B, QUI A, SEX B)
  // If user trained on an alternate day (e.g. WED or SAT), still light up stamps sequentially up to completedThisWeek.
  const canonicalSlots: Array<{ key: WeekStamp['key']; dayIso: number; label: 'A' | 'B' }> = [
    { key: 'SEG', dayIso: 1, label: 'A' },
    { key: 'TER', dayIso: 2, label: 'B' },
    { key: 'QUI', dayIso: 4, label: 'A' },
    { key: 'SEX', dayIso: 5, label: 'B' },
  ];

  // Check direct day matches first, then fill any off-schedule sessions into remaining stamps
  const directMatches = canonicalSlots.map((slot) => {
    const slotDate = addDays(currentWeekStart, slot.dayIso - 1);
    const slotKey = toDateKey(slotDate);
    return completedDaySet.has(slotKey);
  });

  let extraCompleted = Math.max(
    0,
    completedThisWeek - directMatches.filter(Boolean).length
  );

  const weekStamps: WeekStamp[] = canonicalSlots.map((slot, idx) => {
    let done = directMatches[idx] ?? false;
    if (!done && extraCompleted > 0) {
      done = true;
      extraCompleted -= 1;
    }
    return {
      key: slot.key,
      dayIso: slot.dayIso,
      label: slot.label,
      done,
      isToday: todayIsoWeekday === slot.dayIso && now < currentWeekEnd,
    };
  });

  // Recommend next workout code: alternate A -> B based on completedThisWeek parity or weekday
  const nextRecommendedCode: 'A' | 'B' =
    todayIsoWeekday === 2 || todayIsoWeekday === 5
      ? 'B'
      : todayIsoWeekday === 1 || todayIsoWeekday === 4
        ? 'A'
        : completedThisWeek % 2 === 0
          ? 'A'
          : 'B';

  return {
    completedThisWeek,
    weeklyGoal: safeGoal,
    currentStreakWeeks: streakWeeks,
    status,
    shieldsUsedThisWeek,
    weekStamps,
    nextRecommendedCode,
  };
}
