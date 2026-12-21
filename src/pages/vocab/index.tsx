import { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpDown,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Globe,
  Plus,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useWordStore } from '../../store/useWordStore';
import type { NewCustomWordInput, WordBook, WordStatus } from '../../types';
import { playSound, triggerVibrate } from '../../utils/feedback';
import AddWordModal from './components/AddWordModal';
import BookShelf from './components/BookShelf';
import VocabHero from './components/VocabHero';
import WordCard from './components/WordCard';
import {
  VOCAB_THEME_MAP,
  WORD_STATUS_META,
  type StatusFilter,
  type VocabCollectionTab,
} from './theme';

type SortMode = 'default' | 'alpha' | 'priority';

const STATUS_FILTER_OPTIONS: {
  value: StatusFilter;
  label: string;
  dotClass?: string;
}[] = [
  { value: 'all', label: '全部' },
  { value: 'new', label: '未学', dotClass: WORD_STATUS_META.new.dotClass },
  { value: 'fuzzy', label: '模糊', dotClass: WORD_STATUS_META.fuzzy.dotClass },
  { value: 'known', label: '已掌握', dotClass: WORD_STATUS_META.known.dotClass },
];

const SORT_LABELS: Record<SortMode, string> = {
  default: '默认',
  alpha: 'A-Z',
  priority: '生词优先',
};

const STATUS_PRIORITY: Record<WordStatus, number> = {
  fuzzy: 0,
  new: 1,
  known: 2,
};

function fireMiniSparkle() {
  try {
    confetti({
      particleCount: 24,
      spread: 52,
      startVelocity: 24,
      scalar: 0.72,
      ticks: 110,
      origin: { x: 0.5, y: 0.72 },
      colors: ['#34d399', '#38bdf8', '#a78bfa', '#fbbf24'],
      disableForReducedMotion: true,
    });
  } catch {
    // 忽略无 canvas 环境异常
  }
}

export default function VocabPage() {
  const books = useWordStore((s) => s.books);
  const words = useWordStore((s) => s.words);
  const currentBookId = useWordStore((s) => s.currentBookId);
  const wordStatus = useWordStore((s) => s.wordStatus);
  const favorites = useWordStore((s) => s.favorites);
  const wrongWords = useWordStore((s) => s.wrongWords);
  const theme = useWordStore((s) => s.settings.theme);

  const setCurrentBook = useWordStore((s) => s.setCurrentBook);
  const markWord = useWordStore((s) => s.markWord);
  const toggleFavorite = useWordStore((s) => s.toggleFavorite);
  const removeWrongWord = useWordStore((s) => s.removeWrongWord);
  const addCustomWord = useWordStore((s) => s.addCustomWord);

  const [activeTab, setActiveTab] = useState<VocabCollectionTab>('book');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchAllBooks, setSearchAllBooks] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [hideMeaning, setHideMeaning] = useState(false);
  const [expandedWordId, setExpandedWordId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitialWord, setModalInitialWord] = useState('');
  const [highlightedWordId, setHighlightedWordId] = useState<string | null>(
    null,
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const listSectionRef = useRef<HTMLElement | null>(null);

  const palette = VOCAB_THEME_MAP[theme];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);
  const wrongSet = useMemo(() => new Set(wrongWords), [wrongWords]);
  const bookNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const b of books) {
      map[b.id] = b.name;
    }
    return map;
  }, [books]);

  const currentBook = useMemo(
    () => books.find((b) => b.id === currentBookId) ?? books[0],
    [books, currentBookId],
  );

  const globalStats = useMemo(() => {
    let known = 0;
    for (const w of words) {
      if (wordStatus[w.id] === 'known') known += 1;
    }
    return {
      total: words.length,
      known,
    };
  }, [words, wordStatus]);

  const collectionBuckets = useMemo(() => {
    const bookWords = words.filter((w) => w.bookId === currentBookId);
    const favWords = words.filter((w) => favoriteSet.has(w.id));
    const wrongList = words.filter((w) => wrongSet.has(w.id));
    const customList = words.filter((w) => Boolean(w.isCustom));

    return {
      book: bookWords,
      favorites: favWords,
      wrong: wrongList,
      custom: customList,
    };
  }, [words, currentBookId, favoriteSet, wrongSet]);

  const activeBaseWords = useMemo(() => {
    if (activeTab === 'book' && searchAllBooks && searchQuery.trim()) {
      return words;
    }
    return collectionBuckets[activeTab];
  }, [activeTab, searchAllBooks, searchQuery, words, collectionBuckets]);

  const queryMatchedWords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeBaseWords;
    return activeBaseWords.filter(
      (item) =>
        item.word.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.phonetic.toLowerCase().includes(q) ||
        item.partOfSpeech.toLowerCase().includes(q),
    );
  }, [activeBaseWords, searchQuery]);

  const otherBooksMatchCount = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (activeTab !== 'book' || searchAllBooks || !q) return 0;
    return words.filter(
      (item) =>
        item.bookId !== currentBookId &&
        (item.word.toLowerCase().includes(q) ||
          item.meaning.toLowerCase().includes(q) ||
          item.phonetic.toLowerCase().includes(q)),
    ).length;
  }, [activeTab, searchAllBooks, searchQuery, words, currentBookId]);

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      all: queryMatchedWords.length,
      new: 0,
      fuzzy: 0,
      known: 0,
    };
    for (const item of queryMatchedWords) {
      const st = wordStatus[item.id] ?? 'new';
      counts[st] += 1;
    }
    return counts;
  }, [queryMatchedWords, wordStatus]);

  const visibleWords = useMemo(() => {
    const filtered =
      statusFilter === 'all'
        ? queryMatchedWords
        : queryMatchedWords.filter(
            (item) => (wordStatus[item.id] ?? 'new') === statusFilter,
          );

    if (sortMode === 'default') return filtered;

    const cloned = [...filtered];
    if (sortMode === 'alpha') {
      cloned.sort((a, b) => a.word.localeCompare(b.word));
    } else if (sortMode === 'priority') {
      cloned.sort((a, b) => {
        const pa = STATUS_PRIORITY[wordStatus[a.id] ?? 'new'];
        const pb = STATUS_PRIORITY[wordStatus[b.id] ?? 'new'];
        if (pa !== pb) return pa - pb;
        return a.word.localeCompare(b.word);
      });
    }
    return cloned;
  }, [queryMatchedWords, statusFilter, sortMode, wordStatus]);

  const masteredWrongIds = useMemo(
    () =>
      collectionBuckets.wrong
        .filter((w) => wordStatus[w.id] === 'known')
        .map((w) => w.id),
    [collectionBuckets.wrong, wordStatus],
  );

  const handleSelectBook = (book: WordBook) => {
    if (book.id === currentBookId) {
      if (activeTab !== 'book') {
        setActiveTab('book');
        playSound('flip');
      }
      return;
    }
    setCurrentBook(book.id);
    setActiveTab('book');
    setSearchAllBooks(false);
    setExpandedWordId(null);
    playSound('flip');
    triggerVibrate(15);
    showToast(`已翻开「${book.name}」`);
  };

  const handleSwitchTab = (tab: VocabCollectionTab, shouldScroll = false) => {
    if (tab !== activeTab) {
      setActiveTab(tab);
      setStatusFilter('all');
      setSearchAllBooks(false);
      setExpandedWordId(null);
      triggerVibrate(10);
    }
    if (shouldScroll) {
      listSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  const handleToggleFavorite = (wordId: string) => {
    const wasFav = favoriteSet.has(wordId);
    toggleFavorite(wordId);
    showToast(wasFav ? '已从收藏生词本移除' : '已点亮并收入收藏本');
  };

  const handleChangeStatus = (wordId: string, nextStatus: WordStatus) => {
    const prevStatus = wordStatus[wordId] ?? 'new';
    if (prevStatus === nextStatus) return;

    markWord(wordId, nextStatus);
    if (nextStatus === 'known') {
      playSound('success');
      triggerVibrate(18);
      showToast('已标记为「已掌握」');
    } else if (nextStatus === 'fuzzy') {
      playSound('error');
      triggerVibrate(22);
      showToast('已标记「模糊」，同步加入错题本');
    } else {
      playSound('flip');
      triggerVibrate(12);
      showToast('已重置为「未学」');
    }
  };

  const handleRemoveWrong = (wordId: string, alsoMarkKnown = false) => {
    if (alsoMarkKnown && wordStatus[wordId] !== 'known') {
      markWord(wordId, 'known');
    }
    removeWrongWord(wordId);
    playSound('success');
    triggerVibrate(18);
    if (alsoMarkKnown) {
      fireMiniSparkle();
      showToast('太棒了！已攻克并移出错题本');
    } else {
      showToast('已从错题本移出');
    }
  };

  const handleClearMasteredWrong = () => {
    if (masteredWrongIds.length === 0) return;
    masteredWrongIds.forEach((id) => removeWrongWord(id));
    playSound('success');
    triggerVibrate([15, 25, 15]);
    fireMiniSparkle();
    showToast(`已一举清空 ${masteredWrongIds.length} 个已掌握错题`);
  };

  const handleOpenAddModal = (prefillWord = '') => {
    setModalInitialWord(prefillWord);
    setModalOpen(true);
    triggerVibrate(12);
  };

  const handleCreateCustomWord = (
    input: NewCustomWordInput,
    alsoFavorite: boolean,
  ) => {
    const created = addCustomWord(input);
    if (alsoFavorite) {
      toggleFavorite(created.id);
    }

    setModalOpen(false);
    setSearchQuery('');
    setStatusFilter('all');
    setSearchAllBooks(false);

    if (created.bookId !== currentBookId && activeTab === 'book') {
      setCurrentBook(created.bookId);
    } else if (activeTab === 'wrong') {
      setActiveTab('custom');
    }

    setExpandedWordId(created.id);
    setHighlightedWordId(created.id);
    window.setTimeout(() => {
      setHighlightedWordId((prev) => (prev === created.id ? null : prev));
    }, 2600);

    playSound('success');
    triggerVibrate([15, 30, 15]);
    showToast(`已采撷新词「${created.word}」`);
  };

  const handleCycleSort = () => {
    const order: SortMode[] = ['default', 'alpha', 'priority'];
    const next = order[(order.indexOf(sortMode) + 1) % order.length];
    setSortMode(next);
    triggerVibrate(10);
  };

  const collectionTabs: {
    key: VocabCollectionTab;
    label: string;
    count: number;
    icon: typeof BookOpen;
    hotDot?: boolean;
  }[] = [
    {
      key: 'book',
      label: '词书',
      count: collectionBuckets.book.length,
      icon: BookOpen,
    },
    {
      key: 'favorites',
      label: '收藏',
      count: collectionBuckets.favorites.length,
      icon: Star,
    },
    {
      key: 'wrong',
      label: '错题',
      count: collectionBuckets.wrong.length,
      icon: Flame,
      hotDot: collectionBuckets.wrong.length > 0,
    },
    {
      key: 'custom',
      label: '自建',
      count: collectionBuckets.custom.length,
      icon: Sparkles,
    },
  ];

  const showBookBadgeOnCards =
    activeTab !== 'book' || (searchAllBooks && Boolean(searchQuery.trim()));

  return (
    <div className="space-y-4 px-4 pt-5">
      {/* 一、清新水彩呼吸感 Hero 页头 */}
      <VocabHero
        totalWords={globalStats.total}
        knownWords={globalStats.known}
        favoriteCount={favorites.length}
        wrongCount={wrongWords.length}
        currentBookName={currentBook?.name ?? '四级高频'}
        palette={palette}
        onQuickJump={(tab) => handleSwitchTab(tab, true)}
      />

      {/* 二、实体书封质感词书架 */}
      <BookShelf
        books={books}
        words={words}
        wordStatus={wordStatus}
        currentBookId={currentBookId}
        palette={palette}
        onSelectBook={handleSelectBook}
      />

      {/* 三、轻玻璃生词本分组坞 + 灵动搜索筛选条 */}
      <section
        ref={listSectionRef}
        aria-label="生词本分组与检索"
        className="space-y-3 scroll-mt-4"
      >
        {/* 悬浮轻玻璃 4 项分段胶囊 */}
        <div className="grid grid-cols-4 gap-1 rounded-[20px] border border-white/80 bg-white/80 p-1.5 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.08)] backdrop-blur-md dark:border-slate-700/70 dark:bg-slate-800/80">
          {collectionTabs.map(({ key, label, count, icon: Icon, hotDot }) => {
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSwitchTab(key)}
                className={`relative flex items-center justify-center gap-1 rounded-2xl py-2 text-xs font-bold transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="vocab-collection-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className={`absolute inset-0 rounded-2xl ${palette.segmentActivePill}`}
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
                <span className="relative z-10 leading-none">{label}</span>
                <span
                  className={`relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums leading-none ${
                    isActive
                      ? 'bg-white/25 text-white'
                      : hotDot
                        ? 'bg-rose-500/90 text-white'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* 轻盈一体搜索栏 + 释义遮罩/排序胶囊 */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === 'book'
                  ? `搜「${currentBook?.name ?? '词书'}」单词或释义`
                  : '搜英文、中文释义或音标'
              }
              className={`w-full rounded-full border border-slate-200/80 bg-white/90 py-2.5 pl-9 pr-8 text-xs font-medium text-slate-800 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] outline-none transition placeholder:text-slate-400 dark:border-slate-700/80 dark:bg-slate-800/85 dark:text-white dark:placeholder:text-slate-500 ${palette.inputFocus}`}
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="清空搜索"
                onClick={() => {
                  setSearchQuery('');
                  setSearchAllBooks(false);
                }}
                className="absolute right-2.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-slate-200/80 text-slate-600 transition hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* 释义遮罩自查胶囊 */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            title={hideMeaning ? '显示释义' : '遮挡释义自查'}
            onClick={() => {
              setHideMeaning((v) => !v);
              playSound('flip');
              triggerVibrate(12);
            }}
            className={`inline-flex h-10 shrink-0 items-center gap-1 rounded-full border px-3 text-xs font-bold shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] transition ${
              hideMeaning
                ? palette.chipActive
                : 'border-slate-200/80 bg-white/90 text-slate-600 hover:bg-white dark:border-slate-700/80 dark:bg-slate-800/85 dark:text-slate-300'
            }`}
          >
            {hideMeaning ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            <span>自查</span>
          </motion.button>

          {/* 排序切换圆钮 */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            aria-label={`切换排序，当前：${SORT_LABELS[sortMode]}`}
            onClick={handleCycleSort}
            className={`inline-flex h-10 shrink-0 items-center gap-1 rounded-full border px-2.5 text-[11px] font-bold shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] transition ${
              sortMode !== 'default'
                ? `${palette.softBadge}`
                : 'border-slate-200/80 bg-white/90 text-slate-500 hover:bg-white dark:border-slate-700/80 dark:bg-slate-800/85 dark:text-slate-300'
            }`}
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            <span className="hidden min-[380px]:inline">
              {SORT_LABELS[sortMode]}
            </span>
          </motion.button>
        </div>

        {/* 跨词书搜索提示条 */}
        {otherBooksMatchCount > 0 && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => setSearchAllBooks(true)}
            className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2 text-xs font-semibold transition active:scale-[0.99] ${palette.softBadge}`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5" />
              其他词书还有 {otherBooksMatchCount} 个匹配词
            </span>
            <span className="underline underline-offset-2">查全库</span>
          </motion.button>
        )}

        {searchAllBooks && searchQuery.trim() && activeTab === 'book' && (
          <div className="flex items-center justify-between rounded-2xl bg-white/80 px-3.5 py-2 text-xs text-slate-500 shadow-sm dark:bg-slate-800/70 dark:text-slate-300">
            <span>正在全部词书中搜索</span>
            <button
              type="button"
              onClick={() => setSearchAllBooks(false)}
              className={`font-bold ${palette.accentText}`}
            >
              仅看当前词书
            </button>
          </div>
        )}

        {/* 呼吸感状态筛选芯片行 */}
        <div className="flex items-center justify-between gap-2">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5">
            {STATUS_FILTER_OPTIONS.map((opt) => {
              const active = statusFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setStatusFilter(opt.value);
                    triggerVibrate(10);
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition active:scale-[0.96] ${
                    active
                      ? palette.chipActive
                      : 'border-slate-200/75 bg-white/80 text-slate-500 hover:bg-white dark:border-slate-700/70 dark:bg-slate-800/70 dark:text-slate-300'
                  }`}
                >
                  {opt.dotClass && !active && (
                    <span className={`h-1.5 w-1.5 rounded-full ${opt.dotClass}`} />
                  )}
                  <span>{opt.label}</span>
                  <span
                    className={`tabular-nums text-[10px] ${
                      active
                        ? 'opacity-90'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {statusCounts[opt.value]}
                  </span>
                </button>
              );
            })}
          </div>

          {activeTab === 'wrong' && masteredWrongIds.length > 0 && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={handleClearMasteredWrong}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm shadow-emerald-500/25"
            >
              <CheckCircle2 className="h-3 w-3" />
              清已会 ({masteredWrongIds.length})
            </motion.button>
          )}
        </div>
      </section>

      {/* 四、灵动词卡列表（底部留白避免末卡被悬浮按钮遮挡） */}
      <section aria-label="单词列表" className="space-y-2.5 pb-16">
        {visibleWords.length > 0 ? (
          <AnimatePresence mode="popLayout">
            {visibleWords.map((item, idx) => (
              <WordCard
                key={item.id}
                item={item}
                index={idx}
                status={wordStatus[item.id] ?? 'new'}
                isFavorite={favoriteSet.has(item.id)}
                isWrong={wrongSet.has(item.id)}
                bookName={bookNameMap[item.bookId]}
                showBookBadge={showBookBadgeOnCards}
                hideMeaning={hideMeaning}
                isExpanded={expandedWordId === item.id}
                isHighlighted={highlightedWordId === item.id}
                palette={palette}
                onToggleExpand={(id) =>
                  setExpandedWordId((prev) => (prev === id ? null : id))
                }
                onToggleFavorite={handleToggleFavorite}
                onChangeStatus={handleChangeStatus}
                onRemoveWrong={handleRemoveWrong}
              />
            ))}
          </AnimatePresence>
        ) : (
          <EmptyState
            activeTab={activeTab}
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            palette={palette}
            onClearFilters={() => {
              setSearchQuery('');
              setStatusFilter('all');
              setSearchAllBooks(false);
            }}
            onGoToBook={() => {
              setActiveTab('book');
              setStatusFilter('all');
            }}
            onOpenAdd={(prefill) => handleOpenAddModal(prefill)}
          />
        )}
      </section>

      {/* 底部光泽悬浮「录入生词」按钮（稳居 72px TabBar 上方） */}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-30 mx-auto flex max-w-md justify-end px-4">
        <motion.button
          type="button"
          whileHover={{ scale: 1.03, y: -1 }}
          whileTap={{ scale: 0.93 }}
          transition={{ type: 'spring', stiffness: 450, damping: 24 }}
          onClick={() => handleOpenAddModal('')}
          className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-extrabold tracking-wide transition ${palette.fabClass}`}
        >
          <Plus className="h-4 w-4 stroke-[2.6]" />
          <span>录入生词</span>
        </motion.button>
      </div>

      {/* 轻雾感悬浮 Toast 提示 */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="pointer-events-none fixed inset-x-0 bottom-32 z-40 mx-auto flex max-w-md justify-center px-4"
          >
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/90 px-4 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur-md dark:bg-white/95 dark:text-slate-900">
              <Sparkles className="h-3.5 w-3.5 text-amber-300 dark:text-indigo-500" />
              <span>{toastMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 实时预览自定义词录入抽屉 */}
      <AddWordModal
        open={modalOpen}
        books={books}
        existingWords={words}
        defaultBookId={currentBookId}
        initialWord={modalInitialWord}
        palette={palette}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreateCustomWord}
      />
    </div>
  );
}

interface EmptyStateProps {
  activeTab: VocabCollectionTab;
  searchQuery: string;
  statusFilter: StatusFilter;
  palette: (typeof VOCAB_THEME_MAP)['indigo'];
  onClearFilters: () => void;
  onGoToBook: () => void;
  onOpenAdd: (prefill: string) => void;
}

function EmptyState({
  activeTab,
  searchQuery,
  statusFilter,
  palette,
  onClearFilters,
  onGoToBook,
  onOpenAdd,
}: EmptyStateProps) {
  const trimmedQuery = searchQuery.trim();
  const hasFilter = Boolean(trimmedQuery) || statusFilter !== 'all';

  if (hasFilter) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-[24px] border border-dashed border-slate-200/90 bg-white/80 px-5 py-10 text-center backdrop-blur-sm dark:border-slate-700/80 dark:bg-slate-800/55"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
          <Search className="h-5 w-5" />
        </div>
        <h3 className="mt-3 text-sm font-extrabold text-slate-800 dark:text-slate-100">
          未找到匹配的词条
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {trimmedQuery
            ? `暂未收录包含「${trimmedQuery}」的单词`
            : '当前记忆状态下暂无单词'}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={onClearFilters}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50 active:scale-[0.97] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            清空筛选
          </button>
          {trimmedQuery && (
            <button
              type="button"
              onClick={() => onOpenAdd(trimmedQuery)}
              className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-bold transition active:scale-[0.97] ${palette.primaryBtn}`}
            >
              <Plus className="h-3.5 w-3.5" />
              收录「{trimmedQuery}」
            </button>
          )}
        </div>
      </motion.div>
    );
  }

  if (activeTab === 'favorites') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-[24px] border border-amber-200/60 bg-gradient-to-br from-amber-50/70 via-white to-orange-50/40 px-5 py-10 text-center dark:border-amber-500/20 dark:from-amber-950/20 dark:via-slate-800/70 dark:to-slate-800/60"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100/90 text-amber-500 shadow-sm dark:bg-amber-500/20 dark:text-amber-300">
          <Star className="h-5 w-5 fill-current" />
        </div>
        <h3 className="mt-3 text-sm font-extrabold text-slate-800 dark:text-slate-100">
          收藏夹正等你点亮第一颗星
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          在背词或浏览词书时轻点星标，珍藏值得反复回味的重点词汇。
        </p>
        <button
          type="button"
          onClick={onGoToBook}
          className={`mt-4 rounded-full px-5 py-2 text-xs font-bold transition active:scale-[0.97] ${palette.primaryBtn}`}
        >
          去翻看当前词书
        </button>
      </motion.div>
    );
  }

  if (activeTab === 'wrong') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-[24px] border border-emerald-200/60 bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/40 px-5 py-10 text-center dark:border-emerald-500/20 dark:from-emerald-950/20 dark:via-slate-800/70 dark:to-slate-800/60"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100/90 text-emerald-500 shadow-sm dark:bg-emerald-500/20 dark:text-emerald-300">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <h3 className="mt-3 text-sm font-extrabold text-slate-800 dark:text-slate-100">
          错题本晴空万里！
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          背词标记为「模糊」或测验答错的生词会自动收集到这里帮你逐一攻克。
        </p>
      </motion.div>
    );
  }

  if (activeTab === 'custom') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-[24px] border border-slate-200/80 bg-gradient-to-br from-sky-50/50 via-white to-violet-50/40 px-5 py-10 text-center dark:border-slate-700/70 dark:from-slate-800/70 dark:via-slate-800/60 dark:to-indigo-950/30"
      >
        <div
          className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border shadow-sm ${palette.softBadge}`}
        >
          <Sparkles className="h-5 w-5" />
        </div>
        <h3 className="mt-3 text-sm font-extrabold text-slate-800 dark:text-slate-100">
          还没有专属自建词
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          读论文、刷真题或看英文文档邂逅的好词，随时采撷进自己的词库。
        </p>
        <button
          type="button"
          onClick={() => onOpenAdd('')}
          className={`mt-4 inline-flex items-center gap-1 rounded-full px-5 py-2 text-xs font-bold transition active:scale-[0.97] ${palette.primaryBtn}`}
        >
          <Plus className="h-3.5 w-3.5" />
          采撷第一个生词
        </button>
      </motion.div>
    );
  }

  return null;
}
