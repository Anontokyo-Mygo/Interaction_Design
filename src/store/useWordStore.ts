import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BUILTIN_BOOKS, BUILTIN_WORDS } from '../data/words';
import type {
  AppSettings,
  DateKey,
  NewCustomWordInput,
  StudyLog,
  WordItem,
  WordStatus,
  WordStoreState,
} from '../types';

export const STORE_STORAGE_KEY = 'vocab-app-store-v1';

export const DEFAULT_SETTINGS: AppSettings = {
  dailyGoal: 15,
  theme: 'indigo',
  vibrate: true,
  sound: true,
};

/** 获取本地时区 YYYY-MM-DD 日期字符串（offsetDays 为负数表示过去几天） */
export function getLocalDateKey(offsetDays = 0): DateKey {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getEmptyLog(): StudyLog {
  return { learned: 0, quizTotal: 0, quizCorrect: 0 };
}

function createInitialData() {
  return {
    books: BUILTIN_BOOKS,
    words: BUILTIN_WORDS,
    currentBookId: BUILTIN_BOOKS[0].id,
    wordStatus: {} as Record<string, WordStatus>,
    favorites: [] as string[],
    wrongWords: [] as string[],
    studyLogs: {} as Record<DateKey, StudyLog>,
    settings: { ...DEFAULT_SETTINGS },
  };
}

export const useWordStore = create<WordStoreState>()(
  persist(
    (set, get) => ({
      ...createInitialData(),

      setCurrentBook: (bookId) => {
        const exists = get().books.some((b) => b.id === bookId);
        if (!exists) return;
        set({ currentBookId: bookId });
      },

      markWord: (wordId, status) => {
        const today = getLocalDateKey(0);
        set((state) => {
          const prevLog = state.studyLogs[today] ?? getEmptyLog();
          const nextWrongWords =
            status === 'fuzzy'
              ? state.wrongWords.includes(wordId)
                ? state.wrongWords
                : [...state.wrongWords, wordId]
              : state.wrongWords;

          return {
            wordStatus: {
              ...state.wordStatus,
              [wordId]: status,
            },
            wrongWords: nextWrongWords,
            studyLogs:
              status === 'new'
                ? state.studyLogs
                : {
                    ...state.studyLogs,
                    [today]: {
                      ...prevLog,
                      learned: prevLog.learned + 1,
                    },
                  },
          };
        });
      },

      toggleFavorite: (wordId) => {
        set((state) => {
          const exists = state.favorites.includes(wordId);
          return {
            favorites: exists
              ? state.favorites.filter((id) => id !== wordId)
              : [...state.favorites, wordId],
          };
        });
      },

      removeWrongWord: (wordId) => {
        set((state) => ({
          wrongWords: state.wrongWords.filter((id) => id !== wordId),
        }));
      },

      addCustomWord: (input: NewCustomWordInput) => {
        const state = get();
        const targetBookId =
          input.bookId && state.books.some((b) => b.id === input.bookId)
            ? input.bookId
            : state.currentBookId;

        const newWord: WordItem = {
          id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          bookId: targetBookId,
          word: input.word.trim(),
          phonetic: input.phonetic.trim(),
          partOfSpeech: input.partOfSpeech.trim() || 'n.',
          meaning: input.meaning.trim(),
          example: input.example.trim(),
          exampleCn: input.exampleCn.trim(),
          isCustom: true,
        };

        set((prev) => ({
          words: [newWord, ...prev.words],
        }));

        return newWord;
      },

      recordQuizResult: (wordId, isCorrect) => {
        const today = getLocalDateKey(0);
        set((state) => {
          const prevLog = state.studyLogs[today] ?? getEmptyLog();
          const nextWrongWords = !isCorrect
            ? state.wrongWords.includes(wordId)
              ? state.wrongWords
              : [...state.wrongWords, wordId]
            : state.wrongWords;

          return {
            wrongWords: nextWrongWords,
            studyLogs: {
              ...state.studyLogs,
              [today]: {
                ...prevLog,
                quizTotal: prevLog.quizTotal + 1,
                quizCorrect: prevLog.quizCorrect + (isCorrect ? 1 : 0),
              },
            },
          };
        });
      },

      updateSettings: (partial) => {
        set((state) => ({
          settings: {
            ...state.settings,
            ...partial,
          },
        }));
      },

      loadDemoData: () => {
        const demoLogs: Record<DateKey, StudyLog> = {};
        const pattern: StudyLog[] = [
          { learned: 12, quizTotal: 10, quizCorrect: 8 },
          { learned: 16, quizTotal: 12, quizCorrect: 10 },
          { learned: 8, quizTotal: 6, quizCorrect: 5 },
          { learned: 20, quizTotal: 15, quizCorrect: 13 },
          { learned: 15, quizTotal: 10, quizCorrect: 9 },
          { learned: 18, quizTotal: 14, quizCorrect: 12 },
          { learned: 10, quizTotal: 8, quizCorrect: 6 },
          { learned: 22, quizTotal: 16, quizCorrect: 15 },
          { learned: 14, quizTotal: 10, quizCorrect: 8 },
          { learned: 9, quizTotal: 8, quizCorrect: 7 },
        ];

        // 近 10 天（9 天前 ~ 今天）
        for (let i = 0; i < 10; i++) {
          const key = getLocalDateKey(i - 9);
          demoLogs[key] = pattern[i];
        }

        const allWords = get().words;
        const demoStatus: Record<string, WordStatus> = {};
        const demoFavorites: string[] = [];
        const demoWrongWords: string[] = [];

        allWords.forEach((item, index) => {
          const mod = index % 5;
          if (mod === 0 || mod === 1) {
            demoStatus[item.id] = 'known';
          } else if (mod === 2) {
            demoStatus[item.id] = 'fuzzy';
            demoWrongWords.push(item.id);
          } else {
            demoStatus[item.id] = 'new';
          }

          if (index % 4 === 0) {
            demoFavorites.push(item.id);
          }
        });

        set({
          wordStatus: demoStatus,
          favorites: demoFavorites,
          wrongWords: demoWrongWords,
          studyLogs: demoLogs,
        });
      },

      resetAllData: () => {
        set(createInitialData());
      },
    }),
    {
      name: STORE_STORAGE_KEY,
      version: 1,
    },
  ),
);
