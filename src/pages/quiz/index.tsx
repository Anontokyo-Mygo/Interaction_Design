import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Flame,
  Keyboard,
  ListChecks,
  RotateCcw,
  Trophy,
  Undo2,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import type { WordItem } from '../../types';
import { getLocalDateKey, useWordStore } from '../../store/useWordStore';
import { playSound, speakWord, triggerVibrate } from '../../utils/feedback';

type QuizMode = 'choice' | 'spell';
type QuizSource = 'book' | 'wrong';
type AnswerState = 'correct' | 'wrong' | null;

interface LetterTile {
  id: number;
  char: string;
}

interface RoundAnswer {
  word: WordItem;
  isCorrect: boolean;
}

const QUESTION_COUNT = 10;

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
  }
  return arr;
}

function buildChoiceOptions(target: WordItem, allWords: WordItem[]): WordItem[] {
  const seen = new Set<string>([target.meaning]);
  const distractors: WordItem[] = [];
  for (const candidate of shuffle(allWords.filter((w) => w.id !== target.id))) {
    if (seen.has(candidate.meaning)) continue;
    seen.add(candidate.meaning);
    distractors.push(candidate);
    if (distractors.length === 3) break;
  }
  return shuffle([target, ...distractors]);
}

function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export default function QuizPage() {
  const words = useWordStore((s) => s.words);
  const books = useWordStore((s) => s.books);
  const currentBookId = useWordStore((s) => s.currentBookId);
  const wrongWords = useWordStore((s) => s.wrongWords);
  const studyLogs = useWordStore((s) => s.studyLogs);
  const settings = useWordStore((s) => s.settings);
  const recordQuizResult = useWordStore((s) => s.recordQuizResult);

  const [mode, setMode] = useState<QuizMode>('choice');
  const [source, setSource] = useState<QuizSource>('book');
  const [questions, setQuestions] = useState<WordItem[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [choiceOptions, setChoiceOptions] = useState<WordItem[]>([]);
  const [tiles, setTiles] = useState<LetterTile[]>([]);
  const [selectedTileIds, setSelectedTileIds] = useState<number[]>([]);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [answerState, setAnswerState] = useState<AnswerState>(null);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [answers, setAnswers] = useState<RoundAnswer[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showResultModal, setShowResultModal] = useState(false);
  const startAtRef = useRef<number>(Date.now());

  const todayLog = studyLogs[getLocalDateKey(0)];
  const currentBook = books.find((b) => b.id === currentBookId);
  const currentWord = questions[questionIndex];

  const bookPool = useMemo(
    () => words.filter((w) => w.bookId === currentBookId),
    [words, currentBookId],
  );
  const wrongIdSet = useMemo(() => new Set(wrongWords), [wrongWords]);
  const wrongPool = useMemo(
    () => words.filter((w) => wrongIdSet.has(w.id)),
    [words, wrongIdSet],
  );
  const sourcePool = source === 'wrong' ? wrongPool : bookPool;
  const eligiblePool = useMemo(
    () => (mode === 'spell' ? sourcePool.filter((w) => /^[A-Za-z]+$/.test(w.word)) : sourcePool),
    [mode, sourcePool],
  );

  const accent = useMemo(() => {
    if (settings.theme === 'emerald') {
      return {
        text: 'text-emerald-600 dark:text-emerald-400',
        bg: 'bg-emerald-600 dark:bg-emerald-500',
        soft: 'bg-emerald-50 dark:bg-emerald-500/10',
        border: 'border-emerald-500',
      };
    }
    if (settings.theme === 'dark') {
      return {
        text: 'text-indigo-400',
        bg: 'bg-indigo-500',
        soft: 'bg-indigo-500/15',
        border: 'border-indigo-400',
      };
    }
    return {
      text: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-600 dark:bg-indigo-500',
      soft: 'bg-indigo-50 dark:bg-indigo-500/10',
      border: 'border-indigo-500',
    };
  }, [settings.theme]);

  function prepareQuestion(word: WordItem, nextMode: QuizMode) {
    if (nextMode === 'choice') {
      setChoiceOptions(buildChoiceOptions(word, words));
      setTiles([]);
      setSelectedTileIds([]);
    } else {
      const chars = word.word.toLowerCase().split('');
      setTiles(shuffle(chars.map((char, id) => ({ id, char }))));
      setSelectedTileIds([]);
      setChoiceOptions([]);
    }
  }

  function startRound(
    nextMode: QuizMode = mode,
    nextSource: QuizSource = source,
    customPool?: WordItem[],
  ) {
    const base = customPool ?? (nextSource === 'wrong' ? wrongPool : bookPool);
    const eligible = base.filter((w) => (nextMode === 'spell' ? /^[A-Za-z]+$/.test(w.word) : true));
    const picked = shuffle(eligible).slice(0, QUESTION_COUNT);

    setQuestions(picked);
    setQuestionIndex(0);
    setAnswerState(null);
    setSelectedOptionId(null);
    setSelectedTileIds([]);
    setCombo(0);
    setMaxCombo(0);
    setAnswers([]);
    setElapsedSeconds(0);
    setShowResultModal(false);
    startAtRef.current = Date.now();

    if (picked.length > 0) {
      prepareQuestion(picked[0], nextMode);
    }
  }

  useEffect(() => {
    startRound('choice', 'book');
    // 仅在首次挂载时抽取一组题
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (questions.length === 0 || showResultModal) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startAtRef.current) / 1000));
    }, 500);
    return () => window.clearInterval(timer);
  }, [questions.length, showResultModal]);

  function submitAnswer(isCorrect: boolean, chosenOptionId: string | null) {
    if (!currentWord || answerState !== null) return;

    setAnswerState(isCorrect ? 'correct' : 'wrong');
    setSelectedOptionId(chosenOptionId);
    recordQuizResult(currentWord.id, isCorrect);
    setAnswers((prev) => [...prev, { word: currentWord, isCorrect }]);

    const nextCombo = isCorrect ? combo + 1 : 0;
    setCombo(nextCombo);
    setMaxCombo((prev) => Math.max(prev, nextCombo));

    if (isCorrect) {
      playSound('success');
      triggerVibrate(18);
    } else {
      playSound('error');
      triggerVibrate([24, 40, 24]);
    }
  }

  // 字母拼写：拼满即自动判定
  useEffect(() => {
    if (mode !== 'spell' || answerState !== null || !currentWord || tiles.length === 0) return;
    if (selectedTileIds.length !== tiles.length) return;

    const spelled = selectedTileIds
      .map((id) => tiles.find((t) => t.id === id)?.char ?? '')
      .join('');
    const timer = window.setTimeout(() => {
      submitAnswer(spelled === currentWord.word.toLowerCase(), spelled);
    }, 120);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTileIds, tiles, mode, answerState, currentWord]);

  function toggleTile(tileId: number) {
    if (answerState !== null) return;
    setSelectedTileIds((prev) =>
      prev.includes(tileId) ? prev.filter((id) => id !== tileId) : [...prev, tileId],
    );
  }

  function goToNextQuestion() {
    if (questionIndex + 1 >= questions.length) {
      setElapsedSeconds(Math.floor((Date.now() - startAtRef.current) / 1000));
      setShowResultModal(true);
      playSound('success');
      const correctCount = answers.filter((a) => a.isCorrect).length;
      if (questions.length > 0 && correctCount / questions.length >= 0.8) {
        confetti({
          particleCount: 80,
          spread: 65,
          origin: { y: 0.65 },
          colors: ['#6366f1', '#10b981', '#f59e0b'],
        });
      }
      return;
    }

    const nextIndex = questionIndex + 1;
    setQuestionIndex(nextIndex);
    setAnswerState(null);
    setSelectedOptionId(null);
    prepareQuestion(questions[nextIndex], mode);
  }

  const correctCount = answers.filter((a) => a.isCorrect).length;
  const wrongAnswers = answers.filter((a) => !a.isCorrect);
  const accuracy = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const progress = questions.length > 0 ? ((questionIndex + (answerState ? 1 : 0)) / questions.length) * 100 : 0;

  return (
    <div className="px-4 pt-5 space-y-4 select-none touch-manipulation">
      {/* 顶部标题 + 连击 + 今日测验统计 */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">趣味测验</h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            每组 10 题 · 答错自动收录错题本
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <AnimatePresence>
            {combo >= 2 && (
              <motion.div
                key={combo}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold text-white ${accent.bg}`}
              >
                <Flame className="h-3.5 w-3.5" />
                {combo} 连击
              </motion.div>
            )}
          </AnimatePresence>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            今日 {todayLog?.quizCorrect ?? 0}/{todayLog?.quizTotal ?? 0} 题
          </span>
        </div>
      </div>

      {/* 双模式切换 */}
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
        {(
          [
            { key: 'choice', label: '四选一速测', icon: ListChecks },
            { key: 'spell', label: '字母拼写', icon: Keyboard },
          ] as const
        ).map(({ key, label, icon: Icon }) => {
          const active = mode === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                if (active) return;
                setMode(key);
                startRound(key, source);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-medium transition active:scale-[0.98] touch-manipulation ${
                active
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? accent.text : ''}`} />
              {label}
            </button>
          );
        })}
      </div>

      {/* 题源切换：当前词书 / 错题本 */}
      <div className="flex items-center gap-2">
        {(
          [
            { key: 'book', label: currentBook?.name ?? '当前词书', count: bookPool.length },
            { key: 'wrong', label: '错题本', count: wrongPool.length },
          ] as const
        ).map(({ key, label, count }) => {
          const active = source === key;
          return (
            <button
              key={key}
              type="button"
              disabled={count === 0}
              onClick={() => {
                if (active || count === 0) return;
                setSource(key);
                startRound(mode, key);
              }}
              className={`rounded-full border px-3.5 py-2 text-xs font-medium transition active:scale-[0.98] touch-manipulation disabled:opacity-40 ${
                active
                  ? `${accent.border} ${accent.soft} ${accent.text}`
                  : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300'
              }`}
            >
              {label} · {count}
            </button>
          );
        })}
      </div>

      {eligiblePool.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-800/80">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
          <p className="mt-3 text-sm font-medium text-slate-800 dark:text-slate-100">
            {source === 'wrong' ? '错题本还是空的，先去测一组吧' : '当前词书暂无可测验的单词'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSource('book');
              startRound(mode, 'book');
            }}
            className={`mt-4 rounded-xl px-4 py-2 text-sm font-medium text-white active:scale-[0.98] ${accent.bg}`}
          >
            切换到当前词书
          </button>
        </div>
      ) : (
        <motion.div
          animate={answerState === 'wrong' ? { x: [0, -10, 10, -8, 8, -4, 4, 0] } : { x: 0 }}
          transition={{ duration: 0.45 }}
          className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-800/80"
        >
          {/* 进度条 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-slate-700 dark:text-slate-200">
                第 {questionIndex + 1} / {questions.length} 题
              </span>
              <span className="flex items-center gap-1">
                <Clock3 className="h-3.5 w-3.5" />
                {formatDuration(elapsedSeconds)}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
              <motion.div
                className={`h-full rounded-full ${accent.bg}`}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {currentWord && (
            <div className="mt-5 space-y-4">
              {/* 题干卡片 */}
              <div className="rounded-xl bg-slate-50 p-4 text-center dark:bg-slate-900/70">
                {mode === 'choice' ? (
                  <>
                    <div className="flex items-center justify-center gap-2">
                      <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                        {currentWord.word}
                      </h2>
                      <button
                        type="button"
                        aria-label="朗读单词"
                        onClick={() => speakWord(currentWord.word)}
                        className={`rounded-full p-2 transition active:scale-[0.98] touch-manipulation ${accent.text} hover:bg-white dark:hover:bg-slate-800`}
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {currentWord.partOfSpeech} {currentWord.phonetic}
                    </p>
                    <p className="mt-3 text-xs font-medium text-slate-600 dark:text-slate-300">
                      选出正确的中文释义
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      根据释义拼出英文单词 · {currentWord.partOfSpeech}
                    </p>
                    <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100">
                      {currentWord.meaning}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {currentWord.phonetic} · {currentWord.word.length} 个字母
                    </p>
                  </>
                )}
              </div>

              {/* 四选一选项 */}
              {mode === 'choice' && (
                <div className="grid grid-cols-1 gap-2">
                  {choiceOptions.map((option) => {
                    const isAnswer = option.id === currentWord.id;
                    const isChosen = selectedOptionId === option.id;
                    let style =
                      'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-100';
                    if (answerState !== null) {
                      if (isAnswer) {
                        style =
                          'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300';
                      } else if (isChosen) {
                        style =
                          'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300';
                      } else {
                        style += ' opacity-50';
                      }
                    }
                    return (
                      <motion.button
                        key={option.id}
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        disabled={answerState !== null}
                        onClick={() => submitAnswer(isAnswer, option.id)}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left text-sm transition touch-manipulation ${style}`}
                      >
                        <span>{option.meaning}</span>
                        {answerState !== null && isAnswer && (
                          <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                        )}
                        {answerState !== null && isChosen && !isAnswer && (
                          <X className="h-4 w-4 shrink-0 text-rose-500" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              )}

              {/* 字母拼写区 */}
              {mode === 'spell' && (
                <div className="space-y-3">
                  <div className="flex min-h-12 flex-wrap items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-900/60">
                    {currentWord.word.split('').map((_, idx) => {
                      const tileId = selectedTileIds[idx];
                      const char = tiles.find((t) => t.id === tileId)?.char;
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={!char || answerState !== null}
                          onClick={() => toggleTile(tileId)}
                          className={`flex h-10 w-10 items-center justify-center rounded-lg border text-base font-bold uppercase transition active:scale-[0.98] touch-manipulation ${
                            char
                              ? 'border-indigo-300 bg-white text-slate-900 dark:border-indigo-500/60 dark:bg-slate-800 dark:text-slate-100'
                              : 'border-slate-200 bg-transparent dark:border-slate-700'
                          }`}
                        >
                          {char ?? ''}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap justify-center gap-1.5">
                    {tiles.map((tile) => {
                      const used = selectedTileIds.includes(tile.id);
                      return (
                        <motion.button
                          key={tile.id}
                          type="button"
                          whileTap={{ scale: 0.9 }}
                          disabled={answerState !== null}
                          onClick={() => toggleTile(tile.id)}
                          className={`flex h-10 w-10 items-center justify-center rounded-xl border text-base font-bold uppercase shadow-sm transition active:scale-[0.98] touch-manipulation ${
                            used
                              ? `${accent.border} ${accent.soft} ${accent.text} opacity-70`
                              : 'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {tile.char}
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="flex justify-center">
                    <button
                      type="button"
                      disabled={selectedTileIds.length === 0 || answerState !== null}
                      onClick={() => setSelectedTileIds([])}
                      className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs text-slate-500 transition active:scale-[0.98] touch-manipulation hover:bg-slate-100 disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-700"
                    >
                      <Undo2 className="h-3.5 w-3.5" />
                      清空重拼（点已选字母可退回）
                    </button>
                  </div>
                </div>
              )}

              {/* 即时反馈条 */}
              <AnimatePresence mode="wait">
                {answerState !== null && (
                  <motion.div
                    key={answerState}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs ${
                      answerState === 'correct'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                    }`}
                  >
                    {answerState === 'correct' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <div>
                      <p className="font-semibold">
                        {answerState === 'correct'
                          ? `答对了！${combo >= 2 ? ` ${combo} 连击 🔥` : ''}`
                          : '答错了，已自动收录到错题本'}
                      </p>
                      {answerState === 'wrong' && (
                        <p className="mt-0.5 flex flex-wrap items-center gap-1.5">
                          正确答案：<span className="font-bold">{currentWord.word}</span> ·{' '}
                          {currentWord.meaning}
                          <button
                            type="button"
                            aria-label="朗读正确单词"
                            onClick={() => speakWord(currentWord.word)}
                            className="rounded-full p-1.5 transition active:scale-[0.98] touch-manipulation hover:bg-white/60 dark:hover:bg-slate-700"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* 下一题 / 结算 */}
              {answerState !== null && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={goToNextQuestion}
                  className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-3.5 text-sm font-semibold text-white transition active:scale-[0.98] touch-manipulation ${accent.bg}`}
                >
                  {questionIndex + 1 >= questions.length ? '查看结算' : '下一题'}
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              )}
            </div>
          )}
        </motion.div>
      )}

      {/* 结果结算弹窗 */}
      <AnimatePresence>
        {showResultModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-6 pb-24 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 16 }}
              className="max-h-[85vh] w-full max-w-sm overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-800"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className={`h-5 w-5 ${accent.text}`} />
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">本组测验完成</h3>
                </div>
                <button
                  type="button"
                  aria-label="关闭"
                  onClick={() => setShowResultModal(false)}
                  className="rounded-full p-2 text-slate-400 transition active:scale-[0.98] touch-manipulation hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900/70">
                  <p className={`text-xl font-bold ${accent.text}`}>{accuracy}%</p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    正确率 {correctCount}/{questions.length}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900/70">
                  <p className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    {formatDuration(elapsedSeconds)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">耗时</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900/70">
                  <p className="text-xl font-bold text-slate-900 dark:text-slate-100">{maxCombo}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">最高连击</p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  错词汇总（{wrongAnswers.length}）
                </p>
                {wrongAnswers.length === 0 ? (
                  <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    全对！太棒了，本组没有错题 🎉
                  </p>
                ) : (
                  <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto pr-1">
                    {wrongAnswers.map((item) => (
                      <div
                        key={item.word.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs dark:bg-rose-500/10"
                      >
                        <span className="font-semibold text-rose-800 dark:text-rose-300">
                          {item.word.word}
                        </span>
                        <span className="truncate text-rose-700/80 dark:text-rose-300/80">
                          {item.word.meaning}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-2">
                {wrongAnswers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => startRound(mode, 'wrong', wrongAnswers.map((a) => a.word))}
                    className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold text-white transition active:scale-[0.98] ${accent.bg}`}
                  >
                    <RotateCcw className="h-4 w-4" />
                    重练错题（{wrongAnswers.length} 题）
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startRound(mode, source)}
                  className="w-full rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 transition active:scale-[0.98] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  再来一组
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
