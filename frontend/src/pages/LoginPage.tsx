import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Anchor,
  Lock,
  User,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
  Globe,
  Package,
  Boxes,
  ArrowLeftRight,
  BellRing,
  Eye,
  EyeOff,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, sessionExpired } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loginErrFallback);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B192C] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Subtle architectural background glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />

      {/* Top right language switch */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20">
        <button
          type="button"
          onClick={toggleLanguage}
          title={language === 'th' ? 'Switch to English' : 'เปลี่ยนเป็นภาษาไทย'}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800/80 hover:bg-slate-700 text-slate-100 backdrop-blur-md border border-slate-700/80 hover:border-sky-500/50 transition-all shadow-sm cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-sky-400" />
          <span>{language === 'th' ? 'TH' : 'EN'}</span>
        </button>
      </div>

      <div className="w-full max-w-4xl relative z-10 animate-scale-up">
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/20 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Marine Showcase Panel */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#0B192C] via-[#122640] to-[#0E3359] text-white p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden">
            {/* Technical grid pattern overlay */}
            <svg
              className="absolute inset-0 w-full h-full opacity-[0.06] pointer-events-none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern id="login-grid" width="28" height="28" patternUnits="userSpaceOnUse">
                  <path d="M 28 0 L 0 0 0 28" fill="none" stroke="white" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#login-grid)" />
            </svg>

            <div className="relative z-10">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 shadow-lg shadow-sky-500/25 ring-1 ring-white/20 mb-5">
                <Anchor className="w-6 h-6 text-white" />
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-sky-300/90 mb-1.5">
                {t.brandSubtitle}
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white font-display">
                {t.brandTitle}
              </h1>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                {t.systemDescription}
              </p>
            </div>

            <div className="relative z-10 mt-8 pt-6 border-t border-white/10 space-y-3 hidden lg:block">
              <div className="flex items-center gap-3 text-xs text-slate-200">
                <div className="w-7 h-7 rounded-lg bg-sky-500/15 border border-sky-400/20 flex items-center justify-center text-sky-300 shrink-0">
                  <Boxes className="w-3.5 h-3.5" />
                </div>
                <span>{t.navProducts}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-200">
                <div className="w-7 h-7 rounded-lg bg-sky-500/15 border border-sky-400/20 flex items-center justify-center text-sky-300 shrink-0">
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                </div>
                <span>{t.navMovements}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-200">
                <div className="w-7 h-7 rounded-lg bg-sky-500/15 border border-sky-400/20 flex items-center justify-center text-sky-300 shrink-0">
                  <BellRing className="w-3.5 h-3.5" />
                </div>
                <span>{t.navAlerts}</span>
              </div>
            </div>
          </div>

          {/* Right Clean Form Panel */}
          <div className="lg:col-span-7 p-7 sm:p-9 bg-white">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                {t.loginWelcome}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {t.systemDescription}
              </p>
            </div>

            {sessionExpired && !error && (
              <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs sm:text-sm flex items-start gap-2.5 animate-fadeIn">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-500" />
                <div className="font-medium">
                  {language === 'en'
                    ? 'Your session has expired. Please sign in again.'
                    : 'เซสชันหมดอายุแล้ว กรุณาเข้าสู่ระบบใหม่อีกครั้ง'}
                </div>
              </div>
            )}

            {error && (
              <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-start gap-2.5 animate-shake">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-500" />
                <div className="font-medium">{error}</div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.loginEmailLabel}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.loginEmailPlaceholder}
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.loginPasswordLabel}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.loginPasswordPlaceholder}
                    className="w-full pl-10 pr-11 py-2.5 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    title={showPassword ? t.loginHidePassword : t.loginShowPassword}
                    aria-label={showPassword ? t.loginHidePassword : t.loginShowPassword}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-2.5 px-4 bg-[#0B192C] hover:bg-[#142a47] text-white font-semibold rounded-xl shadow-md shadow-slate-900/10 flex items-center justify-center gap-2 transition-all disabled:opacity-60 disabled:cursor-not-allowed text-sm cursor-pointer"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>{t.loginBtnSubmit}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Credentials Fill */}
            <div className="mt-6 p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 text-xs">
              <div className="font-semibold text-slate-700 mb-2.5 flex items-center justify-between">
                <span>{t.loginDemoCredentials}</span>
                <span className="text-[11px] font-normal text-slate-400">{t.loginDemoClickHint}</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setEmail('admin@cirrusmarine.com');
                    setPassword('CirrusMarine2026!');
                  }}
                  className="py-2 px-3 bg-white hover:bg-sky-50 hover:text-sky-700 border border-slate-200 hover:border-sky-300 rounded-xl text-slate-700 font-semibold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
                  <span>Admin</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('staff@cirrusmarine.com');
                    setPassword('CirrusMarine2026!');
                  }}
                  className="py-2 px-3 bg-white hover:bg-sky-50 hover:text-sky-700 border border-slate-200 hover:border-sky-300 rounded-xl text-slate-700 font-semibold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Package className="w-3.5 h-3.5 text-teal-600" />
                  <span>Staff</span>
                </button>
              </div>
              <div className="mt-2.5 text-[11px] text-slate-400 text-center font-mono">
                Password: CirrusMarine2026!
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{t.loginFooterPolicy}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
