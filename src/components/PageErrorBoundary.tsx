import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface PageErrorBoundaryProps {
  pageName: string;
  children: ReactNode;
}

interface PageErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class PageErrorBoundary extends Component<
  PageErrorBoundaryProps,
  PageErrorBoundaryState
> {
  state: PageErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  static getDerivedStateFromError(error: Error): PageErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[PageErrorBoundary:${this.props.pageName}]`, error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="px-4 py-10">
          <div className="rounded-2xl border border-rose-200 bg-white p-6 shadow-sm dark:border-rose-900/60 dark:bg-slate-800/80">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  「{this.props.pageName}」页面渲染出错
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  错误已被隔离，其他底部标签页仍可正常切换使用
                </p>
              </div>
            </div>

            <div className="mb-5 max-h-40 overflow-auto rounded-xl bg-slate-100 p-3 font-mono text-xs leading-relaxed text-rose-700 dark:bg-slate-900 dark:text-rose-300">
              {this.state.error?.message || '未知运行时错误'}
            </div>

            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition active:scale-[0.98] dark:bg-indigo-500"
            >
              <RotateCcw className="h-4 w-4" />
              重试加载此页面
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default PageErrorBoundary;
