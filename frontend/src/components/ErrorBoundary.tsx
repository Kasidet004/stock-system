import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { translations } from '../lib/translations';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      const lang = typeof window !== 'undefined' && localStorage.getItem('cirrus_app_lang') === 'en' ? 'en' : 'th';
      const t = translations[lang];
      return (
        <div className="min-h-screen bg-[#F4F6F9] text-slate-800 flex flex-col items-center justify-center p-6">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-8 max-w-lg w-full text-center shadow-xl ring-1 ring-slate-900/5 relative overflow-hidden">
            <div className="h-1 w-full bg-rose-600 absolute top-0 left-0" />
            <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200/80 text-rose-600 flex items-center justify-center mx-auto mb-5">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-2">
              {t.errBoundaryTitle}
            </h2>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              {t.errBoundaryDesc}
            </p>

            {Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV) && this.state.error && (
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-left mb-6 font-mono text-xs text-rose-700 overflow-x-auto max-h-32">
                {this.state.error.message || String(this.state.error)}
              </div>
            )}

            <div className="flex items-center justify-center gap-3">
              <button
                onClick={this.handleReload}
                className="px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{t.errBoundaryReload}</span>
              </button>
              <button
                onClick={this.handleGoHome}
                className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>{t.errBoundaryHome}</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
