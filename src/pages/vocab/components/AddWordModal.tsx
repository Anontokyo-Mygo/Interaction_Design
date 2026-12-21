import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, BookPlus, Sparkles, Star, X } from 'lucide-react';
import type { NewCustomWordInput, WordBook, WordItem } from '../../../types';
import { getBookCoverSkin, type ThemePalette } from '../theme';

interface AddWordModalProps {
  open: boolean;
  books: WordBook[];
  existingWords: WordItem[];
  defaultBookId: string;
  initialWord?: string;
  palette: ThemePalette;
  onClose: () => void;
  onSubmit: (input: NewCustomWordInput, alsoFavorite: boolean) => void;
}

const POS_PRESETS = ['n.', 'v.', 'adj.', 'adv.', 'n./v.', 'phr.'];

export default function AddWordModal({
  open,
  books,
  existingWords,
  defaultBookId,
  initialWord = '',
  palette,
  onClose,
  onSubmit,
}: AddWordModalProps) {
  const [bookId, setBookId] = useState(defaultBookId);
  const [word, setWord] = useState(initialWord);
  const [phonetic, setPhonetic] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('n.');
  const [meaning, setMeaning] = useState('');
  const [example, setExample] = useState('');
  const [exampleCn, setExampleCn] = useState('');
  const [alsoFavorite, setAlsoFavorite] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setBookId(defaultBookId);
    setWord(initialWord);
    setPhonetic('');
    setPartOfSpeech('n.');
    setMeaning('');
    setExample('');
    setExampleCn('');
    setAlsoFavorite(true);
    setErrorMsg('');
  }, [open, defaultBookId, initialWord]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const duplicateWord = useMemo(() => {
    const normalized = word.trim().toLowerCase();
    if (!normalized) return null;
    return existingWords.find((w) => w.word.toLowerCase() === normalized) ?? null;
  }, [word, existingWords]);

  const selectedBook = books.find((b) => b.id === bookId) ?? books[0];
  const selectedSkin = getBookCoverSkin(bookId);

  const previewPhonetic = phonetic.trim()
    ? phonetic.trim().startsWith('/')
      ? phonetic.trim()
      : `/${phonetic.trim().replace(/^\/|\/$/g, '')}/`
    : '/.../';

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanWord = word.trim();
    const cleanMeaning = meaning.trim();

    if (!cleanWord) {
      setErrorMsg('请输入英文单词或短语');
      return;
    }
    if (!cleanMeaning) {
      setErrorMsg('请输入中文释义');
      return;
    }

    const formattedPhonetic = phonetic.trim()
      ? phonetic.trim().startsWith('/')
        ? phonetic.trim()
        : `/${phonetic.trim().replace(/^\/|\/$/g, '')}/`
      : '';

    onSubmit(
      {
        bookId,
        word: cleanWord,
        phonetic: formattedPhonetic,
        partOfSpeech: partOfSpeech.trim() || 'n.',
        meaning: cleanMeaning,
        example: example.trim(),
        exampleCn: exampleCn.trim(),
      },
      alsoFavorite,
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-word-modal-title"
        >
          {/* 柔和雾面遮罩 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/45 backdrop-blur-[3px]"
          />

          {/* 底部轻盈抽屉 */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-t-[30px] border-t border-white/80 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-slate-700/80 dark:bg-slate-900/95"
          >
            {/* 顶部的淡淡光晕 */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -top-12 right-6 h-32 w-32 rounded-full blur-2xl ${palette.heroBlobA}`}
            />

            {/* 拖拽提示条 */}
            <div className="flex justify-center pt-2.5">
              <span className="h-1 w-10 rounded-full bg-slate-200 dark:bg-slate-700" />
            </div>

            {/* 标题栏 */}
            <div className="relative z-10 flex items-center justify-between px-5 pb-3 pt-2">
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-2xl border shadow-sm ${palette.softBadge}`}
                >
                  <BookPlus className="h-4 w-4" />
                </span>
                <div>
                  <h2
                    id="add-word-modal-title"
                    className="text-base font-extrabold text-slate-900 dark:text-white"
                  >
                    采撷一枚新词
                  </h2>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">
                    实时生成词卡，同步纳入背词与测验
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="关闭弹窗"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100/90 text-slate-500 transition hover:bg-slate-200 active:scale-90 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 表单主体 */}
            <form
              onSubmit={handleFormSubmit}
              className="relative z-10 flex-1 space-y-3.5 overflow-y-auto px-5 pb-6 pt-1"
            >
              {/* 实时迷你词卡预览 */}
              <div
                className={`relative overflow-hidden rounded-2xl border p-3.5 pl-4 transition-colors ${selectedSkin.surface} border-slate-200/70 dark:border-slate-700/70`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute bottom-2.5 left-1.5 top-2.5 w-1 rounded-full ${selectedSkin.spine}`}
                />
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-base font-extrabold text-slate-900 dark:text-white">
                        {word.trim() || 'serendipity'}
                      </span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${selectedSkin.tag}`}
                      >
                        {selectedBook?.name}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                      <span className="font-mono">{previewPhonetic}</span>
                      <span className="rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold italic text-slate-500 dark:bg-slate-800/80 dark:text-slate-300">
                        {partOfSpeech.trim() || 'n.'}
                      </span>
                    </div>
                  </div>
                  <Star
                    className={`h-4 w-4 shrink-0 transition ${
                      alsoFavorite
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </div>
                <p className="mt-1.5 truncate text-xs text-slate-600 dark:text-slate-300">
                  {meaning.trim() || '不期而遇的美好；意外发现珍奇事物的运气'}
                </p>
              </div>

              {/* 归属词书 */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  放入词书
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {books.map((b) => {
                    const selected = b.id === bookId;
                    const skin = getBookCoverSkin(b.id);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setBookId(b.id)}
                        className={`rounded-xl border px-2 py-2 text-xs font-bold transition active:scale-[0.97] ${
                          selected
                            ? `${skin.surface} ${skin.activeBorder} ${skin.accent}`
                            : 'border-slate-200/80 bg-slate-50/80 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {b.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 英文单词 + 音标 */}
              <div className="grid grid-cols-5 gap-2.5">
                <div className="col-span-3 space-y-1.5">
                  <label
                    htmlFor="vocab-input-word"
                    className="text-xs font-bold text-slate-700 dark:text-slate-300"
                  >
                    英文单词 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="vocab-input-word"
                    type="text"
                    autoFocus
                    placeholder="如 serendipity"
                    value={word}
                    onChange={(e) => {
                      setWord(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    className={`w-full rounded-xl border border-slate-200/90 bg-slate-50/90 px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none transition placeholder:font-normal placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800/90 dark:text-white dark:placeholder:text-slate-500 ${palette.inputFocus}`}
                  />
                </div>

                <div className="col-span-2 space-y-1.5">
                  <label
                    htmlFor="vocab-input-phonetic"
                    className="text-xs font-bold text-slate-700 dark:text-slate-300"
                  >
                    音标
                  </label>
                  <input
                    id="vocab-input-phonetic"
                    type="text"
                    placeholder="/.../"
                    value={phonetic}
                    onChange={(e) => setPhonetic(e.target.value)}
                    className={`w-full rounded-xl border border-slate-200/90 bg-slate-50/90 px-3 py-2.5 font-mono text-xs text-slate-900 outline-none transition placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800/90 dark:text-white dark:placeholder:text-slate-500 ${palette.inputFocus}`}
                  />
                </div>
              </div>

              {duplicateWord && (
                <div className="flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    词库中已有「{duplicateWord.word}」（{duplicateWord.meaning}），仍可补充新释义。
                  </span>
                </div>
              )}

              {/* 词性快选 */}
              <div className="space-y-1.5">
                <label
                  htmlFor="vocab-input-pos"
                  className="text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  词性
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {POS_PRESETS.map((pos) => {
                    const selected = partOfSpeech === pos;
                    return (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => setPartOfSpeech(pos)}
                        className={`rounded-full border px-2.5 py-1 text-xs font-semibold italic transition active:scale-95 ${
                          selected
                            ? palette.chipActive
                            : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {pos}
                      </button>
                    );
                  })}
                  <input
                    id="vocab-input-pos"
                    type="text"
                    value={partOfSpeech}
                    onChange={(e) => setPartOfSpeech(e.target.value)}
                    placeholder="自填"
                    className={`w-16 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-center text-xs font-medium text-slate-800 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 ${palette.inputFocus}`}
                  />
                </div>
              </div>

              {/* 中文释义 */}
              <div className="space-y-1.5">
                <label
                  htmlFor="vocab-input-meaning"
                  className="text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  中文释义 <span className="text-rose-500">*</span>
                </label>
                <input
                  id="vocab-input-meaning"
                  type="text"
                  placeholder="如 不期而遇的美好；机缘巧合"
                  value={meaning}
                  onChange={(e) => {
                    setMeaning(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className={`w-full rounded-xl border border-slate-200/90 bg-slate-50/90 px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800/90 dark:text-white dark:placeholder:text-slate-500 ${palette.inputFocus}`}
                />
              </div>

              {/* 双语例句 */}
              <div className="space-y-2 rounded-2xl border border-slate-200/70 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <Sparkles className="h-3 w-3" />
                  <span>语境例句（选填）</span>
                </div>
                <textarea
                  rows={2}
                  placeholder="英文例句，如 Finding that quiet bookshop was pure serendipity."
                  value={example}
                  onChange={(e) => setExample(e.target.value)}
                  className={`w-full resize-none rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 outline-none transition placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 ${palette.inputFocus}`}
                />
                <input
                  type="text"
                  placeholder="中文翻译（选填）"
                  value={exampleCn}
                  onChange={(e) => setExampleCn(e.target.value)}
                  className={`w-full rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 ${palette.inputFocus}`}
                />
              </div>

              {/* 同步加入收藏生词本 */}
              <button
                type="button"
                onClick={() => setAlsoFavorite((v) => !v)}
                className="flex w-full items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-left transition active:scale-[0.99] dark:border-slate-800 dark:bg-slate-800/60"
              >
                <div className="flex items-center gap-2">
                  <Star
                    className={`h-4 w-4 ${
                      alsoFavorite
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      同时加入收藏生词本
                    </div>
                    <div className="text-[11px] text-slate-400 dark:text-slate-500">
                      点亮星标，方便在「收藏」集中温习
                    </div>
                  </div>
                </div>
                <span
                  className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                    alsoFavorite
                      ? 'justify-end bg-amber-400'
                      : 'justify-start bg-slate-300 dark:bg-slate-600'
                  }`}
                >
                  <span className="h-4 w-4 rounded-full bg-white shadow-sm" />
                </span>
              </button>

              {errorMsg && (
                <div className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 dark:bg-rose-950/60 dark:text-rose-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* 底部按钮 */}
              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-2xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className={`flex-[1.6] rounded-2xl py-2.5 text-sm font-bold transition active:scale-[0.98] ${palette.primaryBtn}`}
                >
                  收进词库
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
