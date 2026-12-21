import { motion } from 'framer-motion';
import { BookOpen, Flame, PartyPopper, Target } from 'lucide-react';
import type { ThemeMode } from '../../../types';
import { ACCENTS } from '../theme';

interface OverviewCardProps {
  theme: ThemeMode;
  todayLearned: number;
  dailyGoal: number;
  streak: number;
  totalLearned: number;
  accuracy: number | null;
  onCelebrate: () => void;
}

const RING_RADIUS = 34;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function OverviewCard({
  theme,
  todayLearned,
  dailyGoal,
  streak,
  totalLearned,
  accuracy,
  onCelebrate,
}: OverviewCardProps) {
  const accent = ACCENTS[theme];
  const safeGoal = Math.max(1, dailyGoal);
  const progress = Math.min(1, todayLearned / safeGoal);
  const percent = Math.round(progress * 100);
  const achieved = todayLearned >= safeGoal;
  const remaining = Math.max(0, safeGoal - todayLearned);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-800/80">
      <div className="flex items-center gap-4">
        <div className="relative h-[84px] w-[84px] shrink-0">
          <svg viewBox="0 0 84 84" className="h-full w-full" role="img" aria-label={`今日目标完成 ${percent}%`}>
            <circle
              cx="42"
              cy="42"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="7"
              className="stroke-slate-100 dark:stroke-slate-700/70"
            />
            <motion.circle
              cx="42"
              cy="42"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="7"
              strokeLinecap="round"
              stroke="currentColor"
              className={accent.ring}
              strokeDasharray={RING_CIRCUMFERENCE}
              transform="rotate(-90 42 42)"
              initial={{ strokeDashoffset: RING_CIRCUMFERENCE }}
              animate={{ strokeDashoffset: RING_CIRCUMFERENCE * (1 - progress) }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-bold leading-none text-slate-900 dark:text-white">
              {percent}%
            </span>
            <span className="mt-1 text-[10px] text-slate-400">今日目标</span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-slate-400">今日背词进度</p>
          <div className="mt-0.5 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold leading-none text-slate-900 dark:text-white">
              {todayLearned}
            </span>
            <span className="text-sm text-slate-400">/ {safeGoal} 词</span>
          </div>

          {achieved ? (
            <button
              type="button"
              onClick={onCelebrate}
              className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition active:scale-[0.97] ${accent.softBg} ${accent.text}`}
            >
              <PartyPopper className="h-3.5 w-3.5" />
              目标已达成，点我庆祝
            </button>
          ) : (
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              再背{' '}
              <span className={`font-semibold ${accent.text}`}>{remaining}</span> 词达成今日目标
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 dark:border-slate-700/60">
        <div className="flex flex-col items-center gap-1 rounded-xl bg-slate-50 px-2 py-2.5 dark:bg-slate-900/60">
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            连续打卡
          </span>
          <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
            {streak} <span className="text-[11px] font-medium text-slate-400">天</span>
          </span>
        </div>
        <div className="flex flex-col items-center gap-1 rounded-xl bg-slate-50 px-2 py-2.5 dark:bg-slate-900/60">
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
            <BookOpen className={`h-3.5 w-3.5 ${accent.text}`} />
            累计背词
          </span>
          <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
            {totalLearned} <span className="text-[11px] font-medium text-slate-400">词</span>
          </span>
        </div>
        <div className="flex flex-col items-center gap-1 rounded-xl bg-slate-50 px-2 py-2.5 dark:bg-slate-900/60">
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
            <Target className="h-3.5 w-3.5 text-emerald-500" />
            测验正确率
          </span>
          <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
            {accuracy === null ? '--' : `${accuracy}%`}
          </span>
        </div>
      </div>
    </section>
  );
}
