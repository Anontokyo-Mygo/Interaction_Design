import { useId } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import type { ThemePalette, VocabCollectionTab } from '../theme';
import { WORD_DISPLAY_FONT } from '../theme';

interface VocabHeroProps {
  totalWords: number;
  knownWords: number;
  favoriteCount: number;
  wrongCount: number;
  currentBookName: string;
  palette: ThemePalette;
  onQuickJump: (tab: VocabCollectionTab) => void;
}

export default function VocabHero({
  totalWords,
  knownWords,
  favoriteCount,
  wrongCount,
  currentBookName,
  palette,
  onQuickJump,
}: VocabHeroProps) {
  const gradientId = useId();
  const percent = totalWords > 0 ? Math.round((knownWords / totalWords) * 100) : 0;

  const size = 68;
  const strokeWidth = 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - percent / 100);

  return (
    <motion.header
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="space-y-3"
    >
      {/* 顶行：明确的大字号主标题，右方自然留白避开 Dev 悬浮按钮 */}
      <div className="pr-16">
        <p
          style={{ fontFamily: WORD_DISPLAY_FONT }}
          className="text-[11px] font-bold tracking-wider text-slate-400 dark:text-slate-500"
        >
          VOCABULARY LIBRARY
        </p>
        <h1 className="mt-0.5 text-[25px] font-extrabold tracking-tight text-slate-900 dark:text-white">
          词书与生词本
        </h1>
      </div>

      {/* 主概览卡片：大字号进度数字作为第一视觉锚点，下方 3 项次级数据可直达操作 */}
      <div
        className={`rounded-2xl border p-4 transition-colors ${palette.heroSurface}`}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              当前在学词书
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="truncate text-[22px] font-extrabold tracking-tight text-slate-900 dark:text-white">
                {currentBookName}
              </span>
            </div>
            <p className="mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              全库已掌握{' '}
              <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                {knownWords}
              </span>{' '}
              / {totalWords} 词
            </p>
          </div>

          {/* 右侧总掌握率圆环：以 22px 粗体数字成为一眼可见的核心状态 */}
          <div className="relative flex shrink-0 items-center justify-center">
            <svg width={size} height={size} className="-rotate-90">
              <defs>
                <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={palette.ringStart} />
                  <stop offset="100%" stopColor={palette.ringEnd} />
                </linearGradient>
              </defs>
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                strokeWidth={strokeWidth}
                className="stroke-slate-200/80 dark:stroke-slate-700/70"
              />
              <motion.circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={`url(#${gradientId})`}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ type: 'spring', stiffness: 130, damping: 22 }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                style={{ fontFamily: WORD_DISPLAY_FONT }}
                className="text-[18px] font-extrabold tabular-nums leading-none text-slate-900 dark:text-white"
              >
                {percent}%
              </span>
              <span className="mt-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                掌握率
              </span>
            </div>
          </div>
        </div>

        {/* 次级快捷入口：用数字大于标签的对比引导点击跳转 */}
        <div className="mt-4 grid grid-cols-3 divide-x divide-slate-200/70 border-t border-slate-200/70 pt-3 dark:divide-slate-700/70 dark:border-slate-700/70">
          <button
            type="button"
            onClick={() => onQuickJump('book')}
            className="group flex flex-col items-start pr-2 text-left transition active:opacity-75"
          >
            <span
              style={{ fontFamily: WORD_DISPLAY_FONT }}
              className="text-[22px] font-extrabold tabular-nums leading-none text-emerald-600 dark:text-emerald-400"
            >
              {knownWords}
            </span>
            <span className="mt-1.5 inline-flex items-center gap-0.5 text-xs font-semibold text-slate-600 group-hover:text-slate-900 dark:text-slate-300 dark:group-hover:text-white">
              已掌握
              <ChevronRight className="h-3 w-3 opacity-60 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onQuickJump('favorites')}
            className="group flex flex-col items-start px-3 text-left transition active:opacity-75"
          >
            <span
              style={{ fontFamily: WORD_DISPLAY_FONT }}
              className="text-[22px] font-extrabold tabular-nums leading-none text-amber-500 dark:text-amber-400"
            >
              {favoriteCount}
            </span>
            <span className="mt-1.5 inline-flex items-center gap-0.5 text-xs font-semibold text-slate-600 group-hover:text-slate-900 dark:text-slate-300 dark:group-hover:text-white">
              收藏生词
              <ChevronRight className="h-3 w-3 opacity-60 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onQuickJump('wrong')}
            className="group flex flex-col items-start pl-3 text-left transition active:opacity-75"
          >
            <span
              style={{ fontFamily: WORD_DISPLAY_FONT }}
              className="text-[22px] font-extrabold tabular-nums leading-none text-rose-500 dark:text-rose-400"
            >
              {wrongCount}
            </span>
            <span className="mt-1.5 inline-flex items-center gap-0.5 text-xs font-semibold text-slate-600 group-hover:text-slate-900 dark:text-slate-300 dark:group-hover:text-white">
              待攻克错题
              <ChevronRight className="h-3 w-3 opacity-60 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
        </div>
      </div>
    </motion.header>
  );
}
