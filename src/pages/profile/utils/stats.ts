import type { DateKey, StudyLog, WordItem, WordStatus } from '../../../types';

export interface DayDatum {
  key: DateKey;
  date: Date;
  learned: number;
  quizTotal: number;
  quizCorrect: number;
}

export interface HeatmapCell extends DayDatum {
  /** 是否在可统计范围内（今天及以前） */
  inRange: boolean;
}

export interface MasterySummary {
  total: number;
  known: number;
  fuzzy: number;
  fresh: number;
}

export interface OverallSummary {
  totalLearned: number;
  activeDays: number;
  quizTotal: number;
  quizCorrect: number;
}

export function toDateKey(date: Date): DateKey {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

function buildDatum(date: Date, logs: Record<DateKey, StudyLog>): DayDatum {
  const key = toDateKey(date);
  const log = logs[key];
  return {
    key,
    date,
    learned: log?.learned ?? 0,
    quizTotal: log?.quizTotal ?? 0,
    quizCorrect: log?.quizCorrect ?? 0,
  };
}

/** 生成截至今天的最近 count 天数据（按时间升序） */
export function buildRecentDays(logs: Record<DateKey, StudyLog>, count: number): DayDatum[] {
  const today = parseDateKey(toDateKey(new Date()));
  const days: DayDatum[] = [];
  for (let i = count - 1; i >= 0; i--) {
    days.push(buildDatum(addDays(today, -i), logs));
  }
  return days;
}

/**
 * 生成以周一为列首、按列排布的热力图数据。
 * 返回数组顺序为「第 1 列（周一~周日）→ 第 2 列 …」，与 grid-flow-col grid-rows-7 对应。
 */
export function buildHeatmap(
  logs: Record<DateKey, StudyLog>,
  weeks: number,
): { cells: HeatmapCell[]; startKey: DateKey; endKey: DateKey } {
  const today = parseDateKey(toDateKey(new Date()));
  const todayKey = toDateKey(today);
  // getDay(): 周日=0，转换成以周一为 0 的偏移
  const mondayOffset = (today.getDay() + 6) % 7;
  const currentWeekStart = addDays(today, -mondayOffset);
  const start = addDays(currentWeekStart, -(weeks - 1) * 7);

  const cells: HeatmapCell[] = [];
  for (let col = 0; col < weeks; col++) {
    for (let row = 0; row < 7; row++) {
      const date = addDays(start, col * 7 + row);
      const datum = buildDatum(date, logs);
      cells.push({
        ...datum,
        inRange: datum.key <= todayKey,
      });
    }
  }

  return {
    cells,
    startKey: toDateKey(start),
    endKey: todayKey,
  };
}

export function getHeatLevel(learned: number): 0 | 1 | 2 | 3 | 4 {
  if (learned <= 0) return 0;
  if (learned <= 5) return 1;
  if (learned <= 10) return 2;
  if (learned <= 16) return 3;
  return 4;
}

export function getMasterySummary(
  words: WordItem[],
  wordStatus: Record<string, WordStatus>,
): MasterySummary {
  let known = 0;
  let fuzzy = 0;
  for (const word of words) {
    const status = wordStatus[word.id] ?? 'new';
    if (status === 'known') known += 1;
    else if (status === 'fuzzy') fuzzy += 1;
  }
  return {
    total: words.length,
    known,
    fuzzy,
    fresh: Math.max(0, words.length - known - fuzzy),
  };
}

export function getOverallSummary(logs: Record<DateKey, StudyLog>): OverallSummary {
  let totalLearned = 0;
  let activeDays = 0;
  let quizTotal = 0;
  let quizCorrect = 0;

  for (const log of Object.values(logs)) {
    totalLearned += log.learned;
    quizTotal += log.quizTotal;
    quizCorrect += log.quizCorrect;
    if (log.learned > 0 || log.quizTotal > 0) activeDays += 1;
  }

  return { totalLearned, activeDays, quizTotal, quizCorrect };
}

/** 连续打卡天数：今天有记录从今天算起，否则从昨天算起 */
export function getStreak(logs: Record<DateKey, StudyLog>): number {
  const today = parseDateKey(toDateKey(new Date()));
  const hasActivity = (date: Date): boolean => {
    const log = logs[toDateKey(date)];
    return !!log && (log.learned > 0 || log.quizTotal > 0);
  };

  let cursor = hasActivity(today) ? today : addDays(today, -1);
  let streak = 0;
  while (hasActivity(cursor) && streak < 3650) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function formatMonthDay(date: Date): string {
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

const WEEKDAY_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

export function formatWeekday(date: Date): string {
  return WEEKDAY_LABELS[date.getDay()];
}
