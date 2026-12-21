import { motion } from 'framer-motion';
import { BookX, Heart, Layers } from 'lucide-react';
import type { ThemeMode } from '../../../types';
import { ACCENTS } from '../theme';
import type { MasterySummary } from '../utils/stats';

interface MasteryCardProps {
  theme: ThemeMode;
  mastery: MasterySummary;
  favoriteCount: number;
  wrongCount: number;
}

export default function MasteryCard({
  theme,
  mastery,
  favoriteCount,
  wrongCount,
}: MasteryCardProps) {
  const accent = ACCENTS[theme];
  const { total, known, fuzzy, fresh } = mastery;
  const pct = (value: number) => (total > 0 ? Math.round((value / total) * 100) : 0);

  const segments = [
    { key: 'known', value: known, bar: 'bg-emerald-500', label: '已掌握', dot: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400' },
    { key: 'fuzzy', value: fuzzy, bar: 'bg-amber-400', label: '还模糊', dot: 'bg-amber-400', text: 'text-amber-600 dark:text-amber-400' },
    { key: 'fresh', value: fresh, bar: 'bg-slate-300 dark:bg-slate-600', label: '待学习', dot: 'bg-slate-300 dark:bg-slate-600', text: 'text-slate-600 dark:text-slate-300' },
  ];

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-800/80">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${accent.softBg} ${accent.text}`}
          >
            <Layers className="h-4 w-4" />
          </span>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">词汇掌握度</h2>
        </div>
        <span className="text-[11px] text-slate-400">共 {total} 词</span>
      </div>

      <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700/70">
        {total > 0 &&
          segments.map((segment, index) =>
            segment.value > 0 ? (
              <motion.div
                key={segment.key}
                className={segment.bar}
                initial={{ width: 0 }}
                animate={{ width: `${(segment.value / total) * 100}%` }}
                transition={{ duration: 0.55, ease: 'easeOut', delay: index * 0.05 }}
              />
            ) : null,
          )}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {segments.map((segment) => (
          <div
            key={segment.key}
            className="rounded-xl bg-slate-50 px-2 py-2.5 text-center dark:bg-slate-900/60"
          >
            <div className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
              <span className={`h-1.5 w-1.5 rounded-full ${segment.dot}`} />
              {segment.label}
            </div>
            <div className={`mt-1 text-lg font-bold leading-none ${segment.text}`}>
              {segment.value}
            </div>
            <div className="mt-1 text-[10px] text-slate-400">{pct(segment.value)}%</div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <div className="flex flex-1 items-center gap-1.5 rounded-xl border border-slate-100 px-3 py-2 text-xs text-slate-500 dark:border-slate-700/70 dark:text-slate-400">
          <Heart className="h-3.5 w-3.5 text-amber-500" />
          收藏
          <span className="ml-auto font-semibold text-slate-800 dark:text-slate-100">
            {favoriteCount}
          </span>
        </div>
        <div className="flex flex-1 items-center gap-1.5 rounded-xl border border-slate-100 px-3 py-2 text-xs text-slate-500 dark:border-slate-700/70 dark:text-slate-400">
          <BookX className="h-3.5 w-3.5 text-rose-500" />
          错题本
          <span className="ml-auto font-semibold text-slate-800 dark:text-slate-100">
            {wrongCount}
          </span>
        </div>
      </div>
    </section>
  );
}
