export type WordStatus = 'new' | 'fuzzy' | 'known';

export type ThemeMode = 'indigo' | 'emerald' | 'dark';

export type TabKey = 'learn' | 'quiz' | 'vocab' | 'profile';

export type SoundType = 'success' | 'error' | 'flip';

/** YYYY-MM-DD 格式的本地日期键 */
export type DateKey = string;

export interface WordBook {
  id: string;
  name: string;
  description: string;
  tag: string;
}

export interface WordItem {
  id: string;
  bookId: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
  exampleCn: string;
  isCustom?: boolean;
}

export interface NewCustomWordInput {
  bookId?: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
  exampleCn: string;
}

export interface StudyLog {
  learned: number;
  quizTotal: number;
  quizCorrect: number;
}

export interface AppSettings {
  dailyGoal: number;
  theme: ThemeMode;
  vibrate: boolean;
  sound: boolean;
}

export interface WordStoreState {
  books: WordBook[];
  words: WordItem[];
  currentBookId: string;
  wordStatus: Record<string, WordStatus>;
  favorites: string[];
  wrongWords: string[];
  studyLogs: Record<DateKey, StudyLog>;
  settings: AppSettings;

  setCurrentBook: (bookId: string) => void;
  markWord: (wordId: string, status: WordStatus) => void;
  toggleFavorite: (wordId: string) => void;
  removeWrongWord: (wordId: string) => void;
  addCustomWord: (input: NewCustomWordInput) => WordItem;
  recordQuizResult: (wordId: string, isCorrect: boolean) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  loadDemoData: () => void;
  resetAllData: () => void;
}
