# 背单词 Web App 页面开发接入契约（CONTRACT.md）

> **使用方式**：各位组员在用 AI 辅助编写自己的页面时，请直接把本文档连同你的需求一起发给 AI，即可保证零冲突、零报错接入公共底座。

---

## 1. 分工边界与导出规范（严禁越界）

| 成员 | 页面名称 | 独占可编辑目录 | 入口文件 | 直达调试 URL |
| :--- | :--- | :--- | :--- | :--- |
| 成员 A | 背词学习页 | `src/pages/learn/` | `src/pages/learn/index.tsx` | `http://localhost:5173/?tab=learn` |
| 成员 B | 互动测验页 | `src/pages/quiz/` | `src/pages/quiz/index.tsx` | `http://localhost:5173/?tab=quiz` |
| 成员 C | 词库管理页 | `src/pages/vocab/` | `src/pages/vocab/index.tsx` | `http://localhost:5173/?tab=vocab` |
| 成员 D | 统计与设置页 | `src/pages/profile/` | `src/pages/profile/index.tsx` | `http://localhost:5173/?tab=profile` |

### 硬性规则
1. **只改自己目录**：只能在自己独占目录内新增子组件、Hook 或工具文件，**严禁修改** `src/App.tsx`、`src/types.ts`、`src/store/`、`src/data/`、`src/utils/`、`package.json`。
2. **必须默认导出无参组件**：入口文件 `index.tsx` 必须使用 `export default function XxxPage()` 导出，不接收任何 Props。
3. **禁止私自 `npm install`**：底座已预装以下依赖，直接 `import` 使用即可：
   - `react` / `react-dom` / `typescript`
   - `tailwindcss`（所有样式请仅用 Tailwind 工具类，不要写全局 CSS）
   - `zustand`（通过 `useWordStore` 读写数据）
   - `framer-motion`（页面切换、卡片翻转、手势与微交互动画）
   - `lucide-react`（统一图标库）
   - `canvas-confetti`（已含 `@types/canvas-confetti`，用于打卡/测验通关彩带）

---

## 2. 底座 API 速查表

### 2.1 类型定义（`src/types.ts`）

```ts
import type { WordItem, WordBook, WordStatus, ThemeMode, StudyLog } from '../../types';

type WordStatus = 'new' | 'fuzzy' | 'known';
type ThemeMode = 'indigo' | 'emerald' | 'dark';

interface WordBook {
  id: string;           // 'cet4' | 'kaoyan' | 'cs'
  name: string;         // '四级高频' | '考研核心' | '计算机英语'
  description: string;
  tag: string;
}

interface WordItem {
  id: string;
  bookId: string;
  word: string;
  phonetic: string;
  partOfSpeech: string; // 如 'v.' / 'adj.' / 'n.'
  meaning: string;
  example: string;
  exampleCn: string;
  isCustom?: boolean;
}

interface StudyLog {
  learned: number;      // 当日背词数
  quizTotal: number;    // 当日测验总题数
  quizCorrect: number;  // 当日测验答对数
}
```

### 2.2 全局状态库（`src/store/useWordStore.ts`）

> 所有状态已通过 `zustand/persist` 自动持久化到 `localStorage`，**不要自己操作 `localStorage`**。

```ts
import { useWordStore, getLocalDateKey } from '../../store/useWordStore';
```

| 类型 | 字段 / 方法 | 说明 |
| :--- | :--- | :--- |
| 状态 | `books: WordBook[]` | 内置 3 本词书 |
| 状态 | `words: WordItem[]` | 内置 48 词 + 用户自定义词 |
| 状态 | `currentBookId: string` | 当前选中词书 ID |
| 状态 | `wordStatus: Record<string, WordStatus>` | 单词学习状态（缺省视为 `'new'`） |
| 状态 | `favorites: string[]` | 收藏的单词 ID 列表 |
| 状态 | `wrongWords: string[]` | 错题本单词 ID 列表 |
| 状态 | `studyLogs: Record<'YYYY-MM-DD', StudyLog>` | 每日学习与测验记录（用 `getLocalDateKey(0)` 取今天） |
| 状态 | `settings` | `{ dailyGoal: number; theme: 'indigo'\|'emerald'\|'dark'; vibrate: boolean; sound: boolean }` |
| 方法 | `setCurrentBook(bookId)` | 切换当前词书 |
| 方法 | `markWord(wordId, status)` | 标记状态；非 `'new'` 时今日 `learned + 1`，`'fuzzy'` 自动加入错题本 |
| 方法 | `toggleFavorite(wordId)` | 收藏 / 取消收藏 |
| 方法 | `removeWrongWord(wordId)` | 从错题本移除指定单词 |
| 方法 | `addCustomWord(input)` | 新增自定义单词（`bookId` 可省略，默认当前词书），返回新 `WordItem` |
| 方法 | `recordQuizResult(wordId, isCorrect)` | 记录测验结果；自动更新今日 `quizTotal`/`quizCorrect`，答错自动入错题本 |
| 方法 | `updateSettings(partial)` | 局部更新设置，如 `updateSettings({ theme: 'emerald' })` |
| 方法 | `loadDemoData()` | 生成近 10 天打卡记录与示例词库状态 |
| 方法 | `resetAllData()` | 重置全部进度、错题、收藏与设置 |

**推荐按需订阅写法（避免多余重渲染）：**
```ts
const words = useWordStore((s) => s.words);
const currentBookId = useWordStore((s) => s.currentBookId);
const markWord = useWordStore((s) => s.markWord);
const todayKey = getLocalDateKey(0); // 例如 '2026-12-21'（本地时区，勿用 toISOString）
```

### 2.3 公共交互工具（`src/utils/feedback.ts`）

> 所有方法均已自动读取 `settings.sound` / `settings.vibrate` 开关，并做了浏览器兼容兜底。

```ts
import { speakWord, playSound, triggerVibrate } from '../../utils/feedback';

speakWord('resilient');     // 语音朗读英文单词或例句
playSound('success');       // 播放合成音效：'success' | 'error' | 'flip'
triggerVibrate(18);         // 触发移动端短震动（毫秒或数组）
```

---

## 3. 统一视觉约束（保证 4 页风格一致）

1. **视口与边距**
   - 外层底座已固定为 `max-w-md mx-auto`（移动端 448px 居中容器），且底部已预留 `pb-24` 安全区给 TabBar。
   - 页面根容器推荐：`px-4 pt-5 space-y-4`（左右统一 `16px` 边距，不要写死 `w-screen` 或固定像素宽度）。
   - 如页面内有固定悬浮按钮或底部操作条，请避开底部 `72px` TabBar（可用 `bottom-20`）。
2. **圆角与卡片**
   - 主卡片：`rounded-2xl`（16px）+ `bg-white dark:bg-slate-800/80` + `border border-slate-200/80 dark:border-slate-800` + `shadow-sm`。
   - 按钮 / 标签 / 输入框：`rounded-xl`（12px）或 `rounded-full`（胶囊标签），点击态统一加 `active:scale-[0.98]`。
3. **主题色与暗黑模式**
   - 底座会在 `settings.theme === 'dark'` 时自动给 `<html>` 加上 `dark` 类，**所有浅色背景和文字务必配对写 `dark:` 类**（如 `text-slate-900 dark:text-slate-100`、`bg-slate-50 dark:bg-slate-900`）。
   - 主色调建议根据 `settings.theme` 映射：
     - `indigo`（默认）：主色 `indigo-600`，浅底 `indigo-50`
     - `emerald`：主色 `emerald-600`，浅底 `emerald-50`
     - `dark`：主色 `indigo-400` / `indigo-500`，深底 `slate-900` / `slate-800`
   - 语义色统一：认识/正确 `emerald-500`、模糊/警告 `amber-500`、忘记/错题 `rose-500`。

---

## 4. 三步组装与自测指南

### 开发期自测技巧
- 启动 `npm run dev` 后，直接访问 `http://localhost:5173/?tab=你的页面名`（`learn` / `quiz` / `vocab` / `profile`）即可锁定自己负责的页面。
- 点击右上角 **Dev 悬浮球**（仅开发环境可见），可一键加载近 10 天演示数据、重置全部数据或切换 3 套主题测试适配效果。
- 页面报错时会被 `PageErrorBoundary` 隔离并展示具体报错与「重试」按钮，不会影响其他页面。

### 最终 3 步组装
1. **覆盖目录**：将你开发完成的 `src/pages/<你的目录>/` 整个文件夹复制到公共底座项目的对应位置覆盖占位文件。
2. **类型检查**：在项目根目录运行：
   ```bash
   npm run check
   ```
   确保输出零报错（即与底座 `types.ts`、`useWordStore`、`feedback.ts` 完全兼容）。
3. **构建与预览**：运行 `npm run build` 验证打包通过，再运行 `npm run dev` 或 `npm run preview` 逐一切换底部 4 个 Tab 验收联调效果。
