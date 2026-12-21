import type { ThemeMode, WordStatus } from '../../types';

export type VocabCollectionTab = 'book' | 'favorites' | 'wrong' | 'custom';
export type StatusFilter = 'all' | WordStatus;

export interface ThemePalette {
  /** 主色渐变按钮 */
  primaryBtn: string;
  /** 轻盈主色浅底胶囊 */
  softBadge: string;
  /** 主色强调文字 */
  accentText: string;
  /** Hero 卡片外框与渐变背景 */
  heroSurface: string;
  /** Hero 漂浮光斑 1 */
  heroBlobA: string;
  /** Hero 漂浮光斑 2 */
  heroBlobB: string;
  /** SVG 进度环渐变起止色（hex） */
  ringStart: string;
  ringEnd: string;
  /** 分段导航激活胶囊 */
  segmentActivePill: string;
  /** 搜索框与表单聚焦光晕 */
  inputFocus: string;
  /** 筛选芯片激活态 */
  chipActive: string;
  /** 进度条渐变 */
  progressFill: string;
  /** 悬浮录入按钮 */
  fabClass: string;
  /** 高亮卡片光环 */
  highlightRing: string;
}

export const VOCAB_THEME_MAP: Record<ThemeMode, ThemePalette> = {
  indigo: {
    primaryBtn:
      'bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-500 text-white shadow-md shadow-indigo-500/25 hover:brightness-105',
    softBadge:
      'bg-indigo-50/90 text-indigo-600 border-indigo-200/70',
    accentText: 'text-indigo-600',
    heroSurface:
      'border-white/90 bg-gradient-to-br from-sky-50/95 via-white to-indigo-50/90 shadow-[0_8px_30px_-10px_rgba(99,102,241,0.18)]',
    heroBlobA: 'bg-sky-300/35',
    heroBlobB: 'bg-violet-300/30',
    ringStart: '#38bdf8',
    ringEnd: '#6366f1',
    segmentActivePill:
      'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-md shadow-indigo-500/25',
    inputFocus:
      'focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-500/10',
    chipActive:
      'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-500/20',
    progressFill: 'bg-gradient-to-r from-sky-400 via-indigo-500 to-violet-500',
    fabClass:
      'bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-500 text-white ring-1 ring-white/30 shadow-[0_10px_24px_-6px_rgba(99,102,241,0.55)] hover:brightness-105',
    highlightRing: 'border-indigo-400 ring-4 ring-indigo-500/15',
  },
  emerald: {
    primaryBtn:
      'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-md shadow-emerald-500/25 hover:brightness-105',
    softBadge:
      'bg-emerald-50/90 text-emerald-700 border-emerald-200/70',
    accentText: 'text-emerald-600',
    heroSurface:
      'border-white/90 bg-gradient-to-br from-emerald-50/95 via-white to-teal-50/90 shadow-[0_8px_30px_-10px_rgba(16,185,129,0.18)]',
    heroBlobA: 'bg-emerald-300/35',
    heroBlobB: 'bg-cyan-300/30',
    ringStart: '#34d399',
    ringEnd: '#0d9488',
    segmentActivePill:
      'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/25',
    inputFocus:
      'focus:border-emerald-300 focus:bg-white focus:ring-4 focus:ring-emerald-500/10',
    chipActive:
      'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-500/20',
    progressFill: 'bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500',
    fabClass:
      'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white ring-1 ring-white/30 shadow-[0_10px_24px_-6px_rgba(16,185,129,0.5)] hover:brightness-105',
    highlightRing: 'border-emerald-400 ring-4 ring-emerald-500/15',
  },
  dark: {
    primaryBtn:
      'bg-gradient-to-r from-indigo-500 via-sky-500 to-teal-400 text-white shadow-md shadow-sky-500/20 hover:brightness-110',
    softBadge:
      'bg-indigo-400/15 text-indigo-300 border-indigo-400/30',
    accentText: 'text-sky-300',
    heroSurface:
      'border-slate-700/70 bg-gradient-to-br from-slate-800/95 via-slate-800/85 to-indigo-950/70 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)]',
    heroBlobA: 'bg-sky-500/20',
    heroBlobB: 'bg-violet-500/20',
    ringStart: '#38bdf8',
    ringEnd: '#818cf8',
    segmentActivePill:
      'bg-gradient-to-r from-indigo-500 to-sky-500 text-white shadow-md shadow-indigo-500/25',
    inputFocus:
      'focus:border-sky-400/60 focus:bg-slate-800 focus:ring-4 focus:ring-sky-400/15',
    chipActive:
      'bg-sky-500 text-white border-sky-500 shadow-sm shadow-sky-500/20',
    progressFill: 'bg-gradient-to-r from-sky-400 via-indigo-400 to-teal-300',
    fabClass:
      'bg-gradient-to-r from-indigo-500 via-sky-500 to-teal-400 text-white ring-1 ring-white/20 shadow-[0_10px_26px_-6px_rgba(56,189,248,0.45)] hover:brightness-110',
    highlightRing: 'border-sky-400/80 ring-4 ring-sky-400/20',
  },
};

/** 每本内置词书专属的清新封面色系（自动适配亮暗模式） */
export interface BookCoverSkin {
  surface: string;
  activeBorder: string;
  spine: string;
  tag: string;
  progress: string;
  accent: string;
  ribbon: string;
  watermarkColor: string;
}

const BOOK_COVER_SKINS: Record<string, BookCoverSkin> = {
  cet4: {
    surface:
      'bg-gradient-to-br from-sky-50/95 via-white to-indigo-50/80 dark:from-sky-950/55 dark:via-slate-800/90 dark:to-indigo-950/50',
    activeBorder:
      'border-sky-300/90 shadow-[0_10px_26px_-10px_rgba(14,165,233,0.35)] dark:border-sky-400/60 dark:shadow-[0_10px_26px_-10px_rgba(56,189,248,0.28)]',
    spine: 'bg-gradient-to-b from-sky-400 via-blue-400 to-indigo-400',
    tag: 'bg-sky-100/90 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
    progress: 'bg-gradient-to-r from-sky-400 to-indigo-500',
    accent: 'text-sky-600 dark:text-sky-300',
    ribbon: 'bg-sky-500 text-white',
    watermarkColor: 'text-sky-500/[0.08] dark:text-sky-300/[0.07]',
  },
  kaoyan: {
    surface:
      'bg-gradient-to-br from-emerald-50/95 via-white to-teal-50/80 dark:from-emerald-950/55 dark:via-slate-800/90 dark:to-teal-950/50',
    activeBorder:
      'border-emerald-300/90 shadow-[0_10px_26px_-10px_rgba(16,185,129,0.35)] dark:border-emerald-400/60 dark:shadow-[0_10px_26px_-10px_rgba(52,211,153,0.28)]',
    spine: 'bg-gradient-to-b from-emerald-400 via-teal-400 to-cyan-400',
    tag: 'bg-emerald-100/90 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    progress: 'bg-gradient-to-r from-emerald-400 to-teal-500',
    accent: 'text-emerald-600 dark:text-emerald-300',
    ribbon: 'bg-emerald-500 text-white',
    watermarkColor: 'text-emerald-500/[0.08] dark:text-emerald-300/[0.07]',
  },
  cs: {
    surface:
      'bg-gradient-to-br from-violet-50/95 via-white to-fuchsia-50/70 dark:from-violet-950/55 dark:via-slate-800/90 dark:to-fuchsia-950/40',
    activeBorder:
      'border-violet-300/90 shadow-[0_10px_26px_-10px_rgba(139,92,246,0.35)] dark:border-violet-400/60 dark:shadow-[0_10px_26px_-10px_rgba(167,139,250,0.28)]',
    spine: 'bg-gradient-to-b from-violet-400 via-purple-400 to-fuchsia-400',
    tag: 'bg-violet-100/90 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
    progress: 'bg-gradient-to-r from-violet-400 to-fuchsia-500',
    accent: 'text-violet-600 dark:text-violet-300',
    ribbon: 'bg-violet-500 text-white',
    watermarkColor: 'text-violet-500/[0.08] dark:text-violet-300/[0.07]',
  },
};

export function getBookCoverSkin(bookId: string): BookCoverSkin {
  return BOOK_COVER_SKINS[bookId] ?? BOOK_COVER_SKINS.cet4;
}

export interface StatusMeta {
  label: string;
  badgeClass: string;
  dotClass: string;
  ribbonClass: string;
  activeBtnClass: string;
}

export const WORD_STATUS_META: Record<WordStatus, StatusMeta> = {
  new: {
    label: '未学',
    badgeClass:
      'bg-slate-100/90 text-slate-500 dark:bg-slate-700/70 dark:text-slate-300',
    dotClass: 'bg-slate-300 dark:bg-slate-500',
    ribbonClass: 'bg-slate-200/90 dark:bg-slate-700',
    activeBtnClass:
      'bg-slate-700 text-white border-slate-700 shadow-sm dark:bg-slate-200 dark:text-slate-900 dark:border-slate-200',
  },
  fuzzy: {
    label: '模糊',
    badgeClass:
      'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
    dotClass: 'bg-amber-400',
    ribbonClass: 'bg-gradient-to-b from-amber-300 to-orange-400',
    activeBtnClass:
      'bg-gradient-to-r from-amber-400 to-orange-400 text-white border-amber-400 shadow-sm shadow-amber-500/25',
  },
  known: {
    label: '已掌握',
    badgeClass:
      'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
    dotClass: 'bg-emerald-400',
    ribbonClass: 'bg-gradient-to-b from-emerald-400 to-teal-400',
    activeBtnClass:
      'bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-emerald-500 shadow-sm shadow-emerald-500/25',
  },
};
