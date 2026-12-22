import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import type { ThemeMode } from '../../../types';
import { ACCENTS } from '../theme';
import { formatMonthDay, formatWeekday, type DayDatum } from '../utils/stats';

type TrendMode = 'learn' | 'accuracy';

interface TrendChartProps {
  theme: ThemeMode;
  days: DayDatum[];
}

const MODES: { value: TrendMode; label: string }[] = [
  { value: 'learn', label: '背词量' },
  { value: 'accuracy', label: '测验正确率' },
];

export default function TrendChart({ theme, days }: TrendChartProps) {
  const [mode, setMode] = useState<TrendMode>('learn');
  const accent = ACCENTS[theme];

  const values = days.map((day) => {
    if (mode === 'learn') return day.learned;
    if (day.quizTotal === 0) return null;
    return Math.round((day.quizCorrect / day.quizTotal) * 100);
  });

  const maxValue = Math.max(
    1,
    ...values.map((value) => (value === null ? 0 : value)),
  );

  const weekLearned = days.reduce((sum, day) => sum + day.learned, 0);
  const weekQuizTotal = days.reduce((sum, day) => sum + day.quizTotal, 0);
  const weekQuizCorrect = days.reduce((sum, day) => sum + day.quizCorrect, 0);
  const weekAccuracy =
    weekQuizTotal > 0 ? Math.round((weekQuizCorrect / weekQuizTotal) * 100) : null;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-800/80">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${accent.softBg} ${accent.text}`}
          >
            <TrendingUp className="h-4 w-4" />
          </span>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">近 7 天趋势</h2>
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-900/70">
          {MODES.map((item) => {
            const active = mode === item.value;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(item.value)}
                className="relative rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors"
              >
                {active && (
                  <motion.span
                    layoutId="trend-mode-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-white shadow-sm dark:bg-slate-700"
                  />
                )}
                <span
                  className={`relative z-10 ${
                    active
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex h-36 items-end gap-1.5">
        {days.map((day, index) => {
          const value = values[index];
          const isZero = value === null || value === 0;
          const heightPct =
            value === null || value === 0 ? 2 : Math.max(8, (value / maxValue) * 82);
          const isToday = index === days.length - 1;
          const dateLabel = `${formatMonthDay(day.date)} ${formatWeekday(day.date)}`;

          return (
            <div key={day.key} className="flex h-full flex-1 flex-col items-center">
              <div className="relative flex w-full flex-1 items-end justify-center">
                <motion.div
                  title={
                    mode === 'learn'
                      ? `${dateLabel}：背词 ${day.learned} 词`
                      : `${dateLabel}：测验 ${day.quizCorrect}/${day.quizTotal}`
                  }
                  className={`relative w-full max-w-[28px] rounded-t-md ${
                    isZero ? accent.barSoft : accent.bar
                  }`}
                  initial={{ height: '2%' }}
                  animate={{ height: `${heightPct}%` }}
                  transition={{ duration: 0.45, ease: 'easeOut', delay: index * 0.03 }}
                >
                  <span
                    className={`absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium ${
                      isZero
                        ? 'text-slate-300 dark:text-slate-500'
                        : 'text-slate-600 dark:text-slate-200'
                    }`}
                  >
                    {value === null ? '—' : mode === 'learn' ? value : `${value}%`}
                  </span>
                </motion.div>
              </div>
              <span
                className={`mt-1.5 text-[10px] leading-none ${
                  isToday
                    ? `font-semibold ${accent.text}`
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {isToday ? '今天' : formatWeekday(day.date).replace('周', '')}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-700/60 dark:text-slate-400">
        {mode === 'learn' ? (
          <>
            近 7 天累计背词{' '}
            <span className={`font-semibold ${accent.text}`}>{weekLearned}</span> 词
          </>
        ) : weekAccuracy === null ? (
          '近 7 天还没有测验记录'
        ) : (
          <>
            近 7 天测验 {weekQuizCorrect}/{weekQuizTotal} 题，正确率{' '}
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {weekAccuracy}%
            </span>
          </>
        )}
      </p>
    </section>
  );
}
