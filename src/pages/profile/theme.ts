import type { ThemeMode } from '../../types';

export interface AccentTheme {
  /** 主色文字 */
  text: string;
  /** 主色浅底 */
  softBg: string;
  /** 主色实心按钮底 */
  solidBg: string;
  /** 图表柱条 */
  bar: string;
  /** 图表弱化柱条 */
  barSoft: string;
  /** 进度环描边颜色（配合 stroke="currentColor"） */
  ring: string;
  /** 渐变装饰 */
  gradient: string;
  /** 开关开启态底色 */
  switchOn: string;
  /** 选中态边框 */
  selectedBorder: string;
  /** 选中态 ring */
  selectedRing: string;
  /** 热力图 0~4 级配色 */
  heat: [string, string, string, string, string];
}

export const ACCENTS: Record<ThemeMode, AccentTheme> = {
  indigo: {
    text: 'text-indigo-600 dark:text-indigo-400',
    softBg: 'bg-indigo-50 dark:bg-indigo-950/60',
    solidBg: 'bg-indigo-600 dark:bg-indigo-500',
    bar: 'bg-indigo-500',
    barSoft: 'bg-slate-200 dark:bg-slate-700',
    ring: 'text-indigo-500 dark:text-indigo-400',
    gradient: 'from-indigo-500 via-violet-500 to-indigo-400',
    switchOn: 'bg-indigo-600 dark:bg-indigo-500',
    selectedBorder: 'border-indigo-500 dark:border-indigo-400',
    selectedRing: 'ring-indigo-500 dark:ring-indigo-400',
    heat: [
      'bg-slate-100 dark:bg-slate-700/70',
      'bg-indigo-200 dark:bg-indigo-900',
      'bg-indigo-300 dark:bg-indigo-700',
      'bg-indigo-500',
      'bg-indigo-700 dark:bg-indigo-300',
    ],
  },
  emerald: {
    text: 'text-emerald-600 dark:text-emerald-400',
    softBg: 'bg-emerald-50 dark:bg-emerald-950/60',
    solidBg: 'bg-emerald-600 dark:bg-emerald-500',
    bar: 'bg-emerald-500',
    barSoft: 'bg-slate-200 dark:bg-slate-700',
    ring: 'text-emerald-500 dark:text-emerald-400',
    gradient: 'from-emerald-500 via-teal-500 to-emerald-400',
    switchOn: 'bg-emerald-600 dark:bg-emerald-500',
    selectedBorder: 'border-emerald-500 dark:border-emerald-400',
    selectedRing: 'ring-emerald-500 dark:ring-emerald-400',
    heat: [
      'bg-slate-100 dark:bg-slate-700/70',
      'bg-emerald-200 dark:bg-emerald-900',
      'bg-emerald-300 dark:bg-emerald-700',
      'bg-emerald-500',
      'bg-emerald-700 dark:bg-emerald-300',
    ],
  },
  dark: {
    text: 'text-indigo-400',
    softBg: 'bg-indigo-500/15',
    solidBg: 'bg-indigo-500',
    bar: 'bg-indigo-400',
    barSoft: 'bg-slate-700',
    ring: 'text-indigo-400',
    gradient: 'from-indigo-500 via-sky-500 to-indigo-400',
    switchOn: 'bg-indigo-500',
    selectedBorder: 'border-indigo-400',
    selectedRing: 'ring-indigo-400',
    heat: [
      'bg-slate-700/60',
      'bg-indigo-950',
      'bg-indigo-800',
      'bg-indigo-500',
      'bg-indigo-300',
    ],
  },
};
