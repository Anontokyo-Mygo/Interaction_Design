import { useId } from 'react';
import { motion } from 'framer-motion';
import { Feather, Flame, Sparkles, Star } from 'lucide-react';
import type { ThemePalette, VocabCollectionTab } from '../theme';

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

  // SVG 圆环参数
  const size = 66;
  const strokeWidth = 5.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - percent / 100);

  return (
    <motion.header
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={`relative overflow-hidden rounded-[26px] border p-4 backdrop-blur-md transition-colors ${palette.heroSurface}`}
    >
      {/* 灵动漂浮水彩光斑 */}
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, 10, -4, 0], y: [0, -8, 6, 0], scale: [1, 1.08, 0.96, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className={`pointer-events-none absolute -right-6 -top-8 h-32 w-32 rounded-full blur-2xl ${palette.heroBlobA}`}
      />
      <motion.div
        aria-hidden="true"
        animate={{ x: [0, -10, 6, 0], y: [0, 8, -4, 0], scale: [1, 0.95, 1.06, 1] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className={`pointer-events-none absolute -bottom-10 left-6 h-28 w-28 rounded-full blur-2xl ${palette.heroBlobB}`}
      />

      {/* 主体：左文字 + 右侧圆环（顶部预留右侧 Dev 按钮呼吸空间） */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-1 rounded-full border border-white/80 bg-white/75 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-slate-600 shadow-sm backdrop-blur-sm dark:border-slate-700/80 dark:bg-slate-800/75 dark:text-slate-300">
            <Feather className={`h-3 w-3 ${palette.accentText}`} />
            <span>词迹 · 词库花园</span>
          </div>

          <h1 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            词书与生词本
          </h1>

          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span>正在精读</span>
            <span
              className={`inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${palette.softBadge}`}
            >
              <Sparkles className="h-2.5 w-2.5" />
              {currentBookName}
            </span>
          </p>
        </div>

        {/* 灵动环形总掌握率（向下微偏，完全避开右上角 Dev 悬浮球） */}
        <div className="mt-4 flex shrink-0 flex-col items-center">
          <div className="relative flex items-center justify-center">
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
                className="stroke-slate-200/75 dark:stroke-slate-700/70"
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
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-sm font-extrabold tabular-nums leading-none text-slate-900 dark:text-white">
                {percent}%
              </span>
              <span className="mt-0.5 text-[9px] font-medium text-slate-400 dark:text-slate-400">
                总掌握
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 底部 3 枚轻玻璃快捷胶囊（可直接点击跳转对应生词本） */}
      <div className="relative z-10 mt-3.5 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => onQuickJump('book')}
          className="group flex items-center justify-between rounded-2xl border border-white/80 bg-white/75 px-2.5 py-2 text-left shadow-sm backdrop-blur-sm transition hover:bg-white active:scale-[0.97] dark:border-slate-700/70 dark:bg-slate-800/65 dark:hover:bg-slate-800"
        >
          <div>
            <div className="text-[10px] font-medium text-slate-400 dark:text-slate-400">
              已掌握
            </div>
            <div className="mt-0.5 text-sm font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
              {knownWords}
              <span className="text-[10px] font-medium text-slate-400">
                /{totalWords}
              </span>
            </div>
          </div>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-300">
            <Sparkles className="h-3 w-3" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onQuickJump('favorites')}
          className="group flex items-center justify-between rounded-2xl border border-white/80 bg-white/75 px-2.5 py-2 text-left shadow-sm backdrop-blur-sm transition hover:bg-white active:scale-[0.97] dark:border-slate-700/70 dark:bg-slate-800/65 dark:hover:bg-slate-800"
        >
          <div>
            <div className="text-[10px] font-medium text-slate-400 dark:text-slate-400">
              收藏生词
            </div>
            <div className="mt-0.5 text-sm font-extrabold tabular-nums text-amber-500 dark:text-amber-400">
              {favoriteCount}
            </div>
          </div>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-50 text-amber-500 dark:bg-amber-500/15 dark:text-amber-300">
            <Star className="h-3 w-3 fill-current" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onQuickJump('wrong')}
          className="group flex items-center justify-between rounded-2xl border border-white/80 bg-white/75 px-2.5 py-2 text-left shadow-sm backdrop-blur-sm transition hover:bg-white active:scale-[0.97] dark:border-slate-700/70 dark:bg-slate-800/65 dark:hover:bg-slate-800"
        >
          <div>
            <div className="text-[10px] font-medium text-slate-400 dark:text-slate-400">
              待攻克
            </div>
            <div className="mt-0.5 text-sm font-extrabold tabular-nums text-rose-500 dark:text-rose-400">
              {wrongCount}
            </div>
          </div>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-50 text-rose-500 dark:bg-rose-500/15 dark:text-rose-300">
            <Flame className="h-3 w-3" />
          </span>
        </button>
      </div>
    </motion.header>
  );
}
