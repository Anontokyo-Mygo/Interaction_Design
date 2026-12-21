import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  Eye,
  Sparkles,
  Star,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { WordItem, WordStatus } from '../../../types';
import { playSound, speakWord, triggerVibrate } from '../../../utils/feedback';
import { WORD_STATUS_META, type ThemePalette } from '../theme';

interface WordCardProps {
  item: WordItem;
  index: number;
  status: WordStatus;
  isFavorite: boolean;
  isWrong: boolean;
  bookName?: string;
  showBookBadge: boolean;
  hideMeaning: boolean;
  isExpanded: boolean;
  isHighlighted?: boolean;
  palette: ThemePalette;
  onToggleExpand: (wordId: string) => void;
  onToggleFavorite: (wordId: string) => void;
  onChangeStatus: (wordId: string, nextStatus: WordStatus) => void;
  onRemoveWrong: (wordId: string, alsoMarkKnown?: boolean) => void;
}

const STATUS_OPTIONS: { value: WordStatus; label: string }[] = [
  { value: 'new', label: '未学' },
  { value: 'fuzzy', label: '模糊' },
  { value: 'known', label: '已掌握' },
];

/** 朗读时的 3 条灵动声波小柱 */
function AudioWave() {
  return (
    <span className="flex h-3.5 items-center gap-[2px]" aria-hidden="true">
      {[0, 1, 2].map((bar) => (
        <motion.span
          key={bar}
          animate={{ scaleY: [0.35, 1, 0.45, 0.9, 0.35] }}
          transition={{
            duration: 0.65,
            repeat: Infinity,
            delay: bar * 0.12,
            ease: 'easeInOut',
          }}
          className="h-3 w-[2.5px] origin-center rounded-full bg-current"
        />
      ))}
    </span>
  );
}

export default function WordCard({
  item,
  index,
  status,
  isFavorite,
  isWrong,
  bookName,
  showBookBadge,
  hideMeaning,
  isExpanded,
  isHighlighted = false,
  palette,
  onToggleExpand,
  onToggleFavorite,
  onChangeStatus,
  onRemoveWrong,
}: WordCardProps) {
  const [peekMeaning, setPeekMeaning] = useState(false);
  const [starPopKey, setStarPopKey] = useState(0);
  const [speakingTarget, setSpeakingTarget] = useState<'word' | 'example' | null>(
    null,
  );

  useEffect(() => {
    setPeekMeaning(false);
  }, [hideMeaning]);

  const statusMeta = WORD_STATUS_META[status];
  const shouldMask = hideMeaning && !peekMeaning && !isExpanded;

  const ribbonColor =
    isWrong && status !== 'known'
      ? 'bg-gradient-to-b from-rose-400 to-pink-400'
      : statusMeta.ribbonClass;

  const handleSpeak = (
    e: React.MouseEvent,
    text: string,
    target: 'word' | 'example',
  ) => {
    e.stopPropagation();
    triggerVibrate(12);
    speakWord(text);
    setSpeakingTarget(target);
    window.setTimeout(() => {
      setSpeakingTarget((prev) => (prev === target ? null : prev));
    }, 900);
  };

  const handleStar = (e: React.MouseEvent) => {
    e.stopPropagation();
    playSound('flip');
    triggerVibrate(15);
    setStarPopKey((k) => k + 1);
    onToggleFavorite(item.id);
  };

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -4 }}
      transition={{
        duration: 0.22,
        delay: Math.min(index * 0.02, 0.14),
        ease: 'easeOut',
      }}
      className={`group relative overflow-hidden rounded-[22px] border bg-white/95 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.06)] backdrop-blur-sm transition-all dark:bg-slate-800/85 dark:shadow-[0_4px_16px_-6px_rgba(0,0,0,0.35)] ${
        isHighlighted
          ? palette.highlightRing
          : isExpanded
            ? 'border-slate-300/90 shadow-[0_8px_24px_-10px_rgba(15,23,42,0.12)] dark:border-slate-600/80'
            : 'border-slate-200/70 hover:border-slate-300/80 dark:border-slate-700/70 dark:hover:border-slate-600/80'
      }`}
    >
      {/* 左侧记忆状态丝带 */}
      <span
        aria-hidden="true"
        className={`absolute bottom-3 left-1.5 top-3 w-1 rounded-full transition-colors ${ribbonColor}`}
      />

      {/* 主体点击展开区 */}
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        onClick={() => onToggleExpand(item.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleExpand(item.id);
          }
        }}
        className="cursor-pointer select-none py-3.5 pl-4 pr-3.5 transition-colors hover:bg-slate-50/60 dark:hover:bg-slate-800/95"
      >
        <div className="flex items-start justify-between gap-2">
          {/* 左侧：词头 + 灵动小标签 */}
          <div className="min-w-0 flex-1 pl-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="text-[17px] font-extrabold tracking-tight text-slate-900 dark:text-white">
                {item.word}
              </h3>

              {/* 学习状态胶囊 */}
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusMeta.badgeClass}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                {statusMeta.label}
              </span>

              {isWrong && (
                <span className="inline-flex items-center rounded-full bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-500 dark:bg-rose-500/15 dark:text-rose-300">
                  错题
                </span>
              )}

              {item.isCustom && (
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${palette.softBadge}`}
                >
                  <Sparkles className="h-2.5 w-2.5" />
                  自建
                </span>
              )}

              {showBookBadge && bookName && (
                <span className="rounded-full bg-slate-100/90 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-700/70 dark:text-slate-400">
                  {bookName}
                </span>
              )}
            </div>

            {/* 音标 + 词性 */}
            <div className="mt-1 flex items-center gap-2 text-xs text-slate-400 dark:text-slate-400">
              {item.phonetic && (
                <span className="font-mono text-[11px] tracking-tight">
                  {item.phonetic}
                </span>
              )}
              <span className="rounded-md bg-slate-100/90 px-1.5 py-0.5 text-[10px] font-semibold italic text-slate-500 dark:bg-slate-700/75 dark:text-slate-300">
                {item.partOfSpeech}
              </span>
            </div>
          </div>

          {/* 右侧：声波朗读 / 弹性收藏 / 展开箭头 */}
          <div className="flex shrink-0 items-center gap-1">
            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              aria-label={`朗读 ${item.word}`}
              onClick={(e) => handleSpeak(e, item.word, 'word')}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                speakingTarget === 'word'
                  ? `${palette.softBadge} border`
                  : 'bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:bg-slate-700/50 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200'
              }`}
            >
              {speakingTarget === 'word' ? (
                <AudioWave />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.85 }}
              aria-label={isFavorite ? '取消收藏' : '加入收藏生词本'}
              onClick={handleStar}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                isFavorite
                  ? 'bg-amber-50 text-amber-400 shadow-inner dark:bg-amber-500/15 dark:text-amber-300'
                  : 'bg-slate-50 text-slate-400 hover:bg-amber-50/70 hover:text-amber-400 dark:bg-slate-700/50 dark:text-slate-500 dark:hover:bg-amber-500/10 dark:hover:text-amber-300'
              }`}
            >
              <motion.span
                key={starPopKey}
                initial={starPopKey > 0 ? { scale: 0.6, rotate: -18 } : false}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 520, damping: 16 }}
              >
                <Star className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
              </motion.span>
            </motion.button>

            <span
              className={`flex h-7 w-6 items-center justify-center text-slate-300 transition-transform duration-200 dark:text-slate-500 ${
                isExpanded ? 'rotate-180 text-slate-500 dark:text-slate-300' : ''
              }`}
            >
              <ChevronDown className="h-4 w-4" />
            </span>
          </div>
        </div>

        {/* 释义行（支持雾面轻点揭晓自查） */}
        <div className="mt-2.5 pl-1">
          <AnimatePresence mode="wait" initial={false}>
            {shouldMask ? (
              <motion.button
                key="masked"
                type="button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, filter: 'blur(4px)' }}
                transition={{ duration: 0.16 }}
                onClick={(e) => {
                  e.stopPropagation();
                  playSound('flip');
                  triggerVibrate(10);
                  setPeekMeaning(true);
                }}
                className="relative inline-flex max-w-full items-center gap-2 overflow-hidden rounded-xl border border-slate-200/80 bg-gradient-to-r from-slate-100/90 via-white to-slate-100/90 px-3 py-1.5 text-xs font-medium text-slate-500 shadow-inner transition hover:border-slate-300 active:scale-[0.98] dark:border-slate-700 dark:from-slate-800 dark:via-slate-700/70 dark:to-slate-800 dark:text-slate-300"
              >
                <span className="pointer-events-none select-none truncate opacity-25 blur-[4px]">
                  {item.meaning}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-slate-600 shadow-sm dark:bg-slate-900/85 dark:text-slate-200">
                  <Eye className="h-3 w-3" />
                  轻点揭晓
                </span>
              </motion.button>
            ) : (
              <motion.p
                key="revealed"
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className="text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-200"
              >
                {item.meaning}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 展开抽屉：暖感双语例句 + 掌握度胶囊 + 错题攻克 */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-3 border-t border-slate-100/90 bg-gradient-to-b from-slate-50/80 to-white px-4 py-3.5 pl-5 dark:border-slate-700/60 dark:from-slate-900/55 dark:to-slate-800/60">
              {/* 语境例句卡片 */}
              {(item.example || item.exampleCn) && (
                <div className="relative overflow-hidden rounded-2xl border border-slate-200/60 bg-white/90 p-3 shadow-sm dark:border-slate-700/60 dark:bg-slate-800/80">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 right-2.5 font-serif text-4xl leading-none text-slate-200/70 dark:text-slate-700/60"
                  >
                    ”
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      语境例句
                    </span>
                    {item.example && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={(e) => handleSpeak(e, item.example, 'example')}
                        className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                          speakingTarget === 'example'
                            ? `${palette.softBadge} border`
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {speakingTarget === 'example' ? (
                          <AudioWave />
                        ) : (
                          <Volume2 className="h-3 w-3" />
                        )}
                        <span>朗读</span>
                      </motion.button>
                    )}
                  </div>
                  {item.example && (
                    <p className="relative z-10 mt-1.5 text-xs font-medium leading-relaxed text-slate-800 dark:text-slate-100">
                      {item.example}
                    </p>
                  )}
                  {item.exampleCn && (
                    <p className="relative z-10 mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {item.exampleCn}
                    </p>
                  )}
                </div>
              )}

              {/* 掌握状态胶囊选择 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-400">
                  <span className="font-medium">调整记忆状态</span>
                  {status === 'fuzzy' && (
                    <span className="text-amber-500 dark:text-amber-400">
                      已同步加入错题本
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {STATUS_OPTIONS.map((opt) => {
                    const active = status === opt.value;
                    const optMeta = WORD_STATUS_META[opt.value];
                    return (
                      <motion.button
                        key={opt.value}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onChangeStatus(item.id, opt.value)}
                        className={`flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-semibold transition ${
                          active
                            ? optMeta.activeBtnClass
                            : 'border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                        {opt.label}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* 错题本快捷攻克按钮 */}
              {isWrong && (
                <div className="flex items-center gap-2 pt-0.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onRemoveWrong(item.id, true)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-2.5 text-xs font-bold text-white shadow-sm shadow-emerald-500/25 transition hover:brightness-105"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    攻克并移出错题本
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onRemoveWrong(item.id, false)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-rose-200/80 bg-rose-50/90 px-3 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    移出
                  </motion.button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
