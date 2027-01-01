import type { ThemeMode, WordStatus } from '../../types';

/**
 * 兼顾 Windows / macOS / 移动端的饱满无衬线字体栈：
 * 将 Segoe UI / SF Pro 置于微软雅黑之前，使英文与数字在 Windows 上具备真实 600/700 字重，
 * 中文优先匹配鸿蒙黑体 / 苹方 / 思源黑体 / 微软雅黑，避免界面显得过细发虚。
 */
export const VOCAB_FONT_STACK =
  '"Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, "HarmonyOS Sans SC", "MiSans", "PingFang SC", "Noto Sans SC", "Source Han Sans SC", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif';

export const WORD_DISPLAY_FONT =
  '"Segoe UI Variable Display", "Segoe UI", "SF Pro Display", "Inter", system-ui, sans-serif';

export type VocabCollectionTab = 'book' | 'favorites' | 'wrong' | 'custom';
export type StatusFilter = 'all' | WordStatus;

export interface ThemePalette {
  /** 主操作按钮 */
  primaryBtn: string;
  /** 主色浅底标签 */
  softBadge: string;
  /** 主色文字强调 */
  accentText: string;
  /** Hero 卡片底色与边框 */
  heroSurface: string;
  /** SVG 进度环起止色 */
  ringStart: string;
  ringEnd: string;
  /** 分段导航激活底块 */
  segmentActivePill: string;
  /** 输入框聚焦态 */
  inputFocus: string;
  /** 筛选标签激活态 */
  chipActive: string;
  /** 进度条填充色 */
  progressFill: string;
  /** 悬浮主按钮 */
  fabClass: string;
  /** 新建词卡高亮边框 */
  highlightRing: string;
}

export const VOCAB_THEME_MAP: Record<ThemeMode, ThemePalette> = {
  indigo: {
    primaryBtn:
      'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700',
    softBadge: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    accentText: 'text-indigo-600',
    heroSurface:
      'border-slate-200/80 bg-gradient-to-br from-white via-white to-indigo-50/60 shadow-sm',
    ringStart: '#6366f1',
    ringEnd: '#38bdf8',
    segmentActivePill: 'bg-white text-indigo-600 shadow-sm',
    inputFocus:
      'focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/15',
    chipActive: 'bg-indigo-600 text-white border-indigo-600',
    progressFill: 'bg-indigo-600',
    fabClass:
      'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-700',
    highlightRing: 'border-indigo-400 ring-2 ring-indigo-500/20',
  },
  emerald: {
    primaryBtn:
      'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700',
    softBadge: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    accentText: 'text-emerald-600',
    heroSurface:
      'border-slate-200/80 bg-gradient-to-br from-white via-white to-emerald-50/60 shadow-sm',
    ringStart: '#10b981',
    ringEnd: '#14b8a6',
    segmentActivePill: 'bg-white text-emerald-600 shadow-sm',
    inputFocus:
      'focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-500/15',
    chipActive: 'bg-emerald-600 text-white border-emerald-600',
    progressFill: 'bg-emerald-600',
    fabClass:
      'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-700',
    highlightRing: 'border-emerald-400 ring-2 ring-emerald-500/20',
  },
  dark: {
    primaryBtn:
      'bg-indigo-500 text-white shadow-sm shadow-indigo-500/20 hover:bg-indigo-400',
    softBadge: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30',
    accentText: 'text-indigo-400',
    heroSurface:
      'border-slate-800 bg-gradient-to-br from-slate-800/90 via-slate-800/80 to-indigo-950/50 shadow-sm',
    ringStart: '#818cf8',
    ringEnd: '#38bdf8',
    segmentActivePill: 'bg-slate-700 text-indigo-300 shadow-sm',
    inputFocus:
      'focus:border-indigo-400/70 focus:bg-slate-800 focus:ring-2 focus:ring-indigo-400/20',
    chipActive: 'bg-indigo-500 text-white border-indigo-500',
    progressFill: 'bg-indigo-400',
    fabClass:
      'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30 hover:bg-indigo-400',
    highlightRing: 'border-indigo-400/80 ring-2 ring-indigo-400/25',
  },
};

/** 词书专属克制淡雅色系（无左侧竖条，仅以柔和底色与字号区分层次） */
export interface BookCoverSkin {
  activeSurface: string;
  activeBorder: string;
  tag: string;
  progress: string;
  accent: string;
  activeBadge: string;
}

const BOOK_COVER_SKINS: Record<string, BookCoverSkin> = {
  cet4: {
    activeSurface:
      'bg-gradient-to-br from-sky-50/80 via-white to-indigo-50/50 dark:from-sky-950/40 dark:via-slate-800/90 dark:to-indigo-950/35',
    activeBorder:
      'border-sky-300/90 shadow-sm dark:border-sky-400/50',
    tag: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
    progress: 'bg-sky-500 dark:bg-sky-400',
    accent: 'text-sky-600 dark:text-sky-300',
    activeBadge: 'bg-sky-600 text-white dark:bg-sky-500',
  },
  kaoyan: {
    activeSurface:
      'bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/50 dark:from-emerald-950/40 dark:via-slate-800/90 dark:to-teal-950/35',
    activeBorder:
      'border-emerald-300/90 shadow-sm dark:border-emerald-400/50',
    tag: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    progress: 'bg-emerald-500 dark:bg-emerald-400',
    accent: 'text-emerald-600 dark:text-emerald-300',
    activeBadge: 'bg-emerald-600 text-white dark:bg-emerald-500',
  },
  cs: {
    activeSurface:
      'bg-gradient-to-br from-violet-50/80 via-white to-indigo-50/40 dark:from-violet-950/40 dark:via-slate-800/90 dark:to-indigo-950/35',
    activeBorder:
      'border-violet-300/90 shadow-sm dark:border-violet-400/50',
    tag: 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
    progress: 'bg-violet-500 dark:bg-violet-400',
    accent: 'text-violet-600 dark:text-violet-300',
    activeBadge: 'bg-violet-600 text-white dark:bg-violet-500',
  },
};

export function getBookCoverSkin(bookId: string): BookCoverSkin {
  return BOOK_COVER_SKINS[bookId] ?? BOOK_COVER_SKINS.cet4;
}

export interface StatusMeta {
  label: string;
  badgeClass: string;
  dotClass: string;
  activeBtnClass: string;
}

export const WORD_STATUS_META: Record<WordStatus, StatusMeta> = {
  new: {
    label: '未学',
    badgeClass:
      'bg-slate-100 text-slate-500 dark:bg-slate-700/70 dark:text-slate-300',
    dotClass: 'bg-slate-300 dark:bg-slate-500',
    activeBtnClass:
      'bg-slate-800 text-white border-slate-800 dark:bg-slate-200 dark:text-slate-900 dark:border-slate-200',
  },
  fuzzy: {
    label: '模糊',
    badgeClass:
      'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    dotClass: 'bg-amber-500',
    activeBtnClass: 'bg-amber-500 text-white border-amber-500',
  },
  known: {
    label: '已掌握',
    badgeClass:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    dotClass: 'bg-emerald-500',
    activeBtnClass: 'bg-emerald-500 text-white border-emerald-500',
  },
};
