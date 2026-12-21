import { useEffect, useState, type ComponentType } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  BookOpen,
  Database,
  Library,
  Palette,
  RotateCcw,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import PageErrorBoundary from './components/PageErrorBoundary';
import LearnPage from './pages/learn';
import QuizPage from './pages/quiz';
import VocabPage from './pages/vocab';
import ProfilePage from './pages/profile';
import { useWordStore } from './store/useWordStore';
import type { TabKey, ThemeMode } from './types';

interface TabConfig {
  key: TabKey;
  label: string;
  icon: ComponentType<{ className?: string }>;
  Component: ComponentType;
}

const TABS: TabConfig[] = [
  { key: 'learn', label: '背词', icon: BookOpen, Component: LearnPage },
  { key: 'quiz', label: '测验', icon: Sparkles, Component: QuizPage },
  { key: 'vocab', label: '词库', icon: Library, Component: VocabPage },
  { key: 'profile', label: '统计', icon: BarChart3, Component: ProfilePage },
];

const VALID_TABS = new Set<TabKey>(['learn', 'quiz', 'vocab', 'profile']);

function getTabFromUrl(): TabKey {
  if (typeof window === 'undefined') return 'learn';
  const param = new URLSearchParams(window.location.search).get('tab');
  if (param && VALID_TABS.has(param as TabKey)) {
    return param as TabKey;
  }
  return 'learn';
}

const THEME_STYLES: Record<
  ThemeMode,
  {
    activeText: string;
    activePill: string;
    topBarAccent: string;
    devBtn: string;
  }
> = {
  indigo: {
    activeText: 'text-indigo-600',
    activePill: 'bg-indigo-50',
    topBarAccent: 'from-indigo-500 via-violet-500 to-indigo-400',
    devBtn: 'bg-indigo-600 text-white hover:bg-indigo-700',
  },
  emerald: {
    activeText: 'text-emerald-600',
    activePill: 'bg-emerald-50',
    topBarAccent: 'from-emerald-500 via-teal-500 to-emerald-400',
    devBtn: 'bg-emerald-600 text-white hover:bg-emerald-700',
  },
  dark: {
    activeText: 'text-indigo-400',
    activePill: 'bg-indigo-500/15',
    topBarAccent: 'from-indigo-500 via-sky-500 to-indigo-400',
    devBtn: 'bg-indigo-500 text-white hover:bg-indigo-400',
  },
};

function DevFloatingPanel() {
  const [open, setOpen] = useState(false);
  const theme = useWordStore((s) => s.settings.theme);
  const loadDemoData = useWordStore((s) => s.loadDemoData);
  const resetAllData = useWordStore((s) => s.resetAllData);
  const updateSettings = useWordStore((s) => s.updateSettings);

  const themeOptions: { value: ThemeMode; label: string }[] = [
    { value: 'indigo', label: '靛蓝' },
    { value: 'emerald', label: '翠绿' },
    { value: 'dark', label: '暗黑' },
  ];

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 mx-auto flex max-w-md justify-end px-3">
      <div className="pointer-events-auto relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="开发者调试工具"
          className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold shadow-lg transition active:scale-95 ${THEME_STYLES[theme].devBtn}`}
        >
          {open ? <X className="h-3.5 w-3.5" /> : <Wrench className="h-3.5 w-3.5" />}
          <span>Dev</span>
        </button>

        {open && (
          <div className="mt-2 w-56 rounded-2xl border border-slate-200/90 bg-white/95 p-3 shadow-xl backdrop-blur-md dark:border-slate-700 dark:bg-slate-800/95">
            <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <span>开发环境自测面板</span>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] dark:bg-slate-700">
                DEV
              </span>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  loadDemoData();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-200 active:scale-[0.98] dark:bg-slate-700/80 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                <Database className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
                加载近 10 天演示数据
              </button>

              <button
                type="button"
                onClick={() => {
                  resetAllData();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-100 active:scale-[0.98] dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-950"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                重置全部本地数据
              </button>

              <div className="border-t border-slate-100 pt-2 dark:border-slate-700">
                <div className="mb-1.5 flex items-center gap-1 text-[11px] text-slate-400">
                  <Palette className="h-3 w-3" />
                  <span>快速切换主题</span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {themeOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateSettings({ theme: opt.value })}
                      className={`rounded-lg py-1 text-[11px] font-medium transition ${
                        theme === opt.value
                          ? 'bg-slate-900 text-white dark:bg-indigo-500'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>(getTabFromUrl);
  const theme = useWordStore((s) => s.settings.theme);

  // 同步 dark 类与 data-theme 属性到 html 根节点，保证全局 dark:* 生效
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.dataset.theme = theme;
  }, [theme]);

  // 监听浏览器前进/后退以同步 ?tab= 参数
  useEffect(() => {
    const onPopState = () => setActiveTab(getTabFromUrl());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleSelectTab = (tab: TabKey) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      window.history.replaceState(null, '', url.toString());
    }
  };

  const currentTab = TABS.find((t) => t.key === activeTab) ?? TABS[0];
  const ActivePage = currentTab.Component;
  const themeStyle = THEME_STYLES[theme];

  return (
    <div
      data-theme={theme}
      className="min-h-screen bg-slate-100 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100"
    >
      {/* 居中模拟移动端视口 */}
      <div className="relative mx-auto flex min-h-screen max-w-md flex-col bg-slate-50 shadow-xl transition-colors dark:bg-slate-900">
        {/* 顶部极细主题色装饰条 */}
        <div className={`h-1 w-full bg-gradient-to-r ${themeStyle.topBarAccent}`} />

        {/* 仅开发环境显示的悬浮调试球 */}
        {import.meta.env.DEV && <DevFloatingPanel />}

        {/* 主内容区域：底部预留 pb-24 安全区，外层包裹页面级错误边界 */}
        <main className="flex-1 pb-24">
          <PageErrorBoundary key={currentTab.key} pageName={currentTab.label}>
            <ActivePage />
          </PageErrorBoundary>
        </main>

        {/* 固定底部 4 项 TabBar */}
        <nav
          aria-label="主导航"
          className="fixed bottom-0 left-0 right-0 z-40 mx-auto max-w-md border-t border-slate-200/80 bg-white/90 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-900/90"
        >
          <div className="grid grid-cols-4 gap-1">
            {TABS.map(({ key, label, icon: Icon }) => {
              const isActive = key === activeTab;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectTab(key)}
                  className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-xs font-medium transition-colors ${
                    isActive
                      ? themeStyle.activeText
                      : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-tab-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className={`absolute inset-x-2 inset-y-0.5 rounded-2xl ${themeStyle.activePill}`}
                    />
                  )}
                  <Icon className="relative z-10 h-5 w-5" />
                  <span className="relative z-10 leading-none">{label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
