import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  Eye,
  Star,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { WordItem, WordStatus } from '../../../types';
import { playSound, speakWord } from '../../../utils/feedback';
import { WORD_DISPLAY_FONT, WORD_STATUS_META, type ThemePalette } from '../theme';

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
          className="h-3 w-[2.5px] origin-center rounded-sm bg-current"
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

  const handleSpeak = (
    e: React.MouseEvent,
    text: string,
    target: 'word' | 'example',
  ) => {
    e.stopPropagation();
    speakWord(text);
    setSpeakingTarget(target);
    window.setTimeout(() => {
      setSpeakingTarget((prev) => (prev === target ? null : prev));
    }, 900);
  };

  const handleStar = (e: React.MouseEvent) => {
    e.stopPropagation();
    playSound('flip');
    setStarPopKey((k) => k + 1);
    onToggleFavorite(item.id);
  };

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{
        duration: 0.18,
        delay: Math.min(index * 0.018, 0.12),
        ease: 'easeOut',
      }}
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-colors dark:bg-slate-800/80 ${
        isHighlighted
          ? palette.highlightRing
          : isExpanded
            ? 'border-slate-300 dark:border-slate-600'
            : 'border-slate-200/80 hover:border-slate-300/80 dark:border-slate-800 dark:hover:border-slate-700'
      }`}
    >
      {/* 主体点击区：20px 粗体英文词头作为第一视觉落点，无左侧装饰竖条 */}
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
        className="cursor-pointer select-none px-4 py-3.5 transition-colors hover:bg-slate-50/60 dark:hover:bg-slate-800"
      >
        {/* 顶行：大号词头 + 右侧快捷操作 */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <h3
                style={{ fontFamily: WORD_DISPLAY_FONT }}
                className="text-[21px] font-extrabold leading-snug tracking-[-0.02em] text-slate-900 dark:text-white"
              >
                {item.word}
              </h3>

              {item.phonetic && (
                <span className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.phonetic}
                </span>
              )}
            </div>

            {/* 次级元信息行（克制 11px，不抢夺词头注意力） */}
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold italic text-slate-600 dark:bg-slate-700/80 dark:text-slate-300">
                {item.partOfSpeech}
              </span>

              <span
                className={`rounded-md px-1.5 py-0.5 text-[11px] font-medium ${statusMeta.badgeClass}`}
              >
                {statusMeta.label}
              </span>

              {isWrong && (
                <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-[11px] font-medium text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                  错题
                </span>
              )}

              {item.isCustom && (
                <span
                  className={`rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${palette.softBadge}`}
                >
                  自建
                </span>
              )}

              {showBookBadge && bookName && (
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-500 dark:bg-slate-700/70 dark:text-slate-400">
                  {bookName}
                </span>
              )}
            </div>
          </div>

          {/* 右侧：克制圆角的朗读 / 收藏 / 展开图标 */}
          <div className="flex shrink-0 items-center gap-1 pt-0.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              aria-label={`朗读 ${item.word}`}
              onClick={(e) => handleSpeak(e, item.word, 'word')}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                speakingTarget === 'word'
                  ? `${palette.softBadge} border`
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-700/80 dark:hover:text-slate-200'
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
              whileTap={{ scale: 0.88 }}
              aria-label={isFavorite ? '取消收藏' : '加入收藏生词本'}
              onClick={handleStar}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                isFavorite
                  ? 'bg-amber-50 text-amber-500 dark:bg-amber-500/15 dark:text-amber-400'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:text-slate-500 dark:hover:bg-slate-700/80 dark:hover:text-amber-400'
              }`}
            >
              <motion.span
                key={starPopKey}
                initial={starPopKey > 0 ? { scale: 0.65, rotate: -14 } : false}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 16 }}
              >
                <Star className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
              </motion.span>
            </motion.button>

            <span
              className={`flex h-8 w-6 items-center justify-center text-slate-300 transition-transform duration-200 dark:text-slate-500 ${
                isExpanded ? 'rotate-180 text-slate-500 dark:text-slate-300' : ''
              }`}
            >
              <ChevronDown className="h-4 w-4" />
            </span>
          </div>
        </div>

        {/* 第二视觉层：14px 清晰中文释义（或自查雾面遮罩） */}
        <div className="mt-2.5">
          <AnimatePresence mode="wait" initial={false}>
            {shouldMask ? (
              <motion.button
                key="masked"
                type="button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, filter: 'blur(3px)' }}
                transition={{ duration: 0.15 }}
                onClick={(e) => {
                  e.stopPropagation();
                  playSound('flip');
                  setPeekMeaning(true);
                }}
                className="inline-flex max-w-full items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:border-slate-400 active:scale-[0.98] dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-300"
              >
                <span className="pointer-events-none select-none truncate opacity-25 blur-[4px]">
                  {item.meaning}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-200">
                  <Eye className="h-3.5 w-3.5" />
                  轻点查看释义
                </span>
              </motion.button>
            ) : (
              <motion.p
                key="revealed"
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16 }}
                className="text-[14.5px] font-semibold leading-relaxed text-slate-800 dark:text-slate-100"
              >
                {item.meaning}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 展开抽屉：例句（13.5px 英文主句 + 12px 中文译文）→ 记忆状态切换 → 错题攻克 */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-3.5 border-t border-slate-100 bg-slate-50/75 px-4 py-3.5 dark:border-slate-700/70 dark:bg-slate-900/50">
              {(item.example || item.exampleCn) && (
                <div className="rounded-xl border border-slate-200/70 bg-white p-3 dark:border-slate-700/70 dark:bg-slate-800/80">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                      语境例句
                    </span>
                    {item.example && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={(e) => handleSpeak(e, item.example, 'example')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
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
                        <span>朗读例句</span>
                      </motion.button>
                    )}
                  </div>
                  {item.example && (
                    <p className="mt-1.5 text-[13.5px] font-medium leading-relaxed text-slate-800 dark:text-slate-100">
                      {item.example}
                    </p>
                  )}
                  {item.exampleCn && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {item.exampleCn}
                    </p>
                  )}
                </div>
              )}

              {/* 掌握状态切换 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-400">
                  <span className="font-medium">标记记忆状态</span>
                  {status === 'fuzzy' && (
                    <span className="text-amber-600 dark:text-amber-400">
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
                        whileTap={{ scale: 0.97 }}
                        onClick={() => onChangeStatus(item.id, opt.value)}
                        className={`flex items-center justify-center gap-1 rounded-xl border py-2 text-[13px] font-semibold transition ${
                          active
                            ? optMeta.activeBtnClass
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                        {opt.label}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* 错题本主次分明的操作区 */}
              {isWrong && (
                <div className="flex items-center gap-2 pt-0.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onRemoveWrong(item.id, true)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                  >
                    <Check className="h-4 w-4" />
                    攻克并移出错题本
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onRemoveWrong(item.id, false)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:border-slate-700 dark:bg-slate-800 dark:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    仅移出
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
