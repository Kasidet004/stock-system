import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { ApiError, type ApiErrorCode } from '../lib/api';
import {
  Lock,
  User,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
  Globe,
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
  const [errorState, setErrorState] = useState<{
    code?: ApiErrorCode;
    status?: number;
    message: string;
  } | null>(null);

  const error = errorState
    ? errorState.code === 'SERVER_UNAVAILABLE'
      ? language === 'en'
        ? `Unable to connect to the server right now${errorState.status ? ` (HTTP ${errorState.status})` : ''}. Please try again shortly.`
        : 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ในขณะนี้ กรุณาลองใหม่อีกครั้งในอีกสักครู่'
      : errorState.code === 'NETWORK_ERROR'
      ? language === 'en'
        ? 'Unable to connect to the server. Please check your connection and try again.'
        : 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่อแล้วลองใหม่อีกครั้ง'
      : errorState.code === 'SERVER_ERROR'
      ? language === 'en'
        ? `Temporary server error${errorState.status ? ` (HTTP ${errorState.status})` : ''}. Please try again shortly.`
        : `เซิร์ฟเวอร์เกิดข้อผิดพลาดชั่วคราว${errorState.status ? ` (รหัส ${errorState.status})` : ''} กรุณาลองใหม่อีกครั้ง`
      : errorState.message
    : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorState(null);
    setLoading(true);

    try {
      await login(email.trim(), password);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorState({ code: err.code, status: err.status, message: err.message });
      } else {
        setErrorState({ message: err instanceof Error ? err.message : t.loginErrFallback });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#071324] via-[#0B1D36] to-[#081A30] flex items-center justify-center px-4 sm:px-6 pt-14 pb-28 sm:pt-16 sm:pb-36 relative overflow-hidden">
      {/* Maritime Blueprint Grid Background */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="maritime-bg-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#7dd3fc" strokeWidth="0.7" />
            <circle cx="0" cy="0" r="1.2" fill="#38bdf8" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#maritime-bg-grid)" />
      </svg>

      {/* Ambient Drifting Ocean Glows (centered behind card) */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="relative w-full max-w-4xl h-[28rem]">
          <div className="absolute -left-16 -top-12 w-[28rem] h-[28rem] rounded-full bg-sky-500/25 blur-[100px] animate-ocean-glow" />
          <div
            className="absolute -right-12 -bottom-10 w-[26rem] h-[26rem] rounded-full bg-cyan-400/20 blur-[95px] animate-ocean-glow"
            style={{ animationDelay: '-6s' }}
          />
          <div
            className="absolute left-1/3 top-1/4 w-[22rem] h-[22rem] rounded-full bg-blue-500/20 blur-[90px] animate-ocean-glow"
            style={{ animationDelay: '-3s' }}
          />
        </div>
      </div>

      {/* Rotating Maritime Compass / Radar Ring (Top-Left) */}
      <div className="absolute -top-36 -left-36 w-[28rem] h-[28rem] pointer-events-none opacity-[0.26] hidden md:block">
        <svg viewBox="0 0 400 400" className="w-full h-full animate-compass-spin" fill="none">
          <circle cx="200" cy="200" r="185" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="6 10" />
          <circle cx="200" cy="200" r="145" stroke="#7dd3fc" strokeWidth="1" />
          <circle cx="200" cy="200" r="95" stroke="#fbbf24" strokeWidth="0.9" strokeDasharray="3 6" opacity="0.75" />
          <line x1="200" y1="8" x2="200" y2="392" stroke="#7dd3fc" strokeWidth="0.7" strokeDasharray="4 8" />
          <line x1="8" y1="200" x2="392" y2="200" stroke="#7dd3fc" strokeWidth="0.7" strokeDasharray="4 8" />
          <polygon points="200,20 207,48 193,48" fill="#fbbf24" />
          <polygon points="200,380 207,352 193,352" fill="#38bdf8" opacity="0.65" />
          <polygon points="380,200 352,193 352,207" fill="#38bdf8" opacity="0.65" />
          <polygon points="20,200 48,193 48,207" fill="#38bdf8" opacity="0.65" />
        </svg>
      </div>

      {/* Rotating Radar Ring (Bottom-Right) */}
      <div className="absolute -bottom-44 -right-44 w-[32rem] h-[32rem] pointer-events-none opacity-[0.22] hidden md:block">
        <svg viewBox="0 0 400 400" className="w-full h-full animate-compass-spin-reverse" fill="none">
          <circle cx="200" cy="200" r="188" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="12 8" />
          <circle cx="200" cy="200" r="136" stroke="#2dd4bf" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="200" cy="200" r="82" stroke="#7dd3fc" strokeWidth="0.9" />
          <path d="M 200 200 L 200 12 A 188 188 0 0 1 333 67 Z" fill="url(#radar-sweep)" opacity="0.55" />
          <defs>
            <linearGradient id="radar-sweep" x1="200" y1="200" x2="333" y2="67" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Animated Layered Ocean Waves at Bottom */}
      <div className="absolute inset-x-0 bottom-0 h-44 sm:h-52 pointer-events-none overflow-hidden">
        {/* Back Wave */}
        <svg
          className="absolute bottom-0 left-0 w-[200%] h-36 sm:h-44 animate-wave-slow opacity-20"
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
        >
          <path
            d="M0,80 C180,140 360,20 540,80 C720,140 900,20 1080,80 C1260,140 1350,50 1440,80 L1440,160 L0,160 Z"
            fill="#0284c7"
          />
        </svg>
        {/* Middle Wave */}
        <svg
          className="absolute bottom-0 left-0 w-[200%] h-28 sm:h-36 animate-wave-medium opacity-25"
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
        >
          <path
            d="M0,96 C240,36 480,150 720,96 C960,42 1200,150 1440,96 L1440,160 L0,160 Z"
            fill="#0369a1"
          />
        </svg>
        {/* Sailing Cirrus Marine Vessel (between Middle & Front Wave) */}
        <div className="absolute bottom-5 sm:bottom-7 left-0 animate-ship-sail pointer-events-none">
          <svg
            viewBox="0 0 320 112"
            className="w-56 sm:w-72 h-auto animate-ship-bob drop-shadow-[0_10px_24px_rgba(14,165,233,0.35)]"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="cirrus-hull-grad" x1="60" y1="68" x2="292" y2="92" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#0f2f4f" />
                <stop offset="55%" stopColor="#123d66" />
                <stop offset="100%" stopColor="#091e36" />
              </linearGradient>
              <linearGradient id="cirrus-super-grad" x1="110" y1="28" x2="225" y2="70" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#f0f9ff" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#bae6fd" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.82" />
              </linearGradient>
              <linearGradient id="cirrus-upper-grad" x1="140" y1="22" x2="215" y2="48" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
                <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.86" />
              </linearGradient>
              <linearGradient id="cirrus-glass-grad" x1="150" y1="36" x2="225" y2="54" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#082f49" />
                <stop offset="45%" stopColor="#0369a1" />
                <stop offset="100%" stopColor="#0c4a6e" />
              </linearGradient>
              <linearGradient id="cirrus-wake-grad" x1="4" y1="90" x2="105" y2="90" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#bae6fd" stopOpacity="0" />
                <stop offset="65%" stopColor="#7dd3fc" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.7" />
              </linearGradient>
              <linearGradient id="cirrus-reflect-grad" x1="175" y1="90" x2="175" y2="108" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="cirrus-beacon-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fde047" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#fbbf24" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="cirrus-stbd-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#10b981" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Soft Water Reflection Beneath Hull */}
            <ellipse cx="182" cy="96" rx="92" ry="7" fill="url(#cirrus-reflect-grad)" />

            {/* Multi-layered Trailing Foam Wake */}
            <path d="M6 88 Q38 84 74 87 T112 88" stroke="url(#cirrus-wake-grad)" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M18 94 Q54 91 92 94" stroke="url(#cirrus-wake-grad)" strokeWidth="1.4" strokeOpacity="0.7" strokeLinecap="round" />
            <path d="M36 99 Q66 97 96 99" stroke="#7dd3fc" strokeOpacity="0.25" strokeWidth="1" strokeLinecap="round" />

            {/* Sleek Radar Mast, Crossbar & Satcom Dome */}
            <path d="M174 36 L167 15" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" />
            <path d="M178 36 L173 20" stroke="#7dd3fc" strokeOpacity="0.7" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="158" y1="22" x2="177" y2="22" stroke="#e0f2fe" strokeOpacity="0.8" strokeWidth="1.3" strokeLinecap="round" />
            {/* Radar Scanner Bar */}
            <rect x="163" y="18.5" width="9" height="2" rx="1" fill="#f8fafc" />
            {/* Satcom Radome */}
            <ellipse cx="156" cy="33" rx="5.5" ry="4" fill="#f0f9ff" stroke="#7dd3fc" strokeWidth="0.7" />

            {/* Masthead Amber Beacon with Glow */}
            <circle cx="167" cy="13" r="8" fill="url(#cirrus-beacon-glow)" className="animate-nav-beacon" />
            <circle cx="167" cy="13" r="2.2" fill="#fef08a" className="animate-nav-beacon" />

            {/* Swept-Back Radar Arch / Flybridge Spoiler */}
            <path
              d="M142 46 L154 31 C156 29 159 29 162 29 L185 33 L182 37 L160 34 L151 46 Z"
              fill="url(#cirrus-upper-grad)"
              stroke="#38bdf8"
              strokeOpacity="0.45"
              strokeWidth="0.8"
            />

            {/* Upper Bridge Deckhouse */}
            <path
              d="M126 53 L140 38 C143 35.5 147 35 152 35 L196 36 C203 36.5 210 40 218 48 L224 54 L126 54 Z"
              fill="url(#cirrus-upper-grad)"
              stroke="#38bdf8"
              strokeOpacity="0.4"
              strokeWidth="0.9"
            />

            {/* Panoramic Raked Bridge Visor Windows */}
            <path
              d="M148 42 L196 42 C202 42 208 45 214 50 L144 50 Z"
              fill="url(#cirrus-glass-grad)"
              stroke="#7dd3fc"
              strokeOpacity="0.55"
              strokeWidth="0.7"
            />
            {/* Subtle Interior Warm Glow inside Bridge */}
            <path d="M156 44.5 H176 L174 48 H154 Z" fill="#fef08a" fillOpacity="0.42" />
            <path d="M180 44.5 H197 L200 48 H178 Z" fill="#bae6fd" fillOpacity="0.45" />

            {/* Main Deck Superstructure (Aerodynamic Profile) */}
            <path
              d="M90 69 L102 55 C106 52 112 51 119 51 L226 51 C234 51 241 55 248 64 L252 70 L90 70 Z"
              fill="url(#cirrus-super-grad)"
              stroke="#38bdf8"
              strokeOpacity="0.4"
              strokeWidth="0.9"
            />

            {/* Main Deck Sculpted Side Windows */}
            <path
              d="M116 57 L225 57 C231 57 235 59 239 63 L112 63 Z"
              fill="url(#cirrus-glass-grad)"
              stroke="#38bdf8"
              strokeOpacity="0.45"
              strokeWidth="0.7"
            />
            {/* Warm Cabin Window Highlights */}
            <rect x="122" y="58.5" width="16" height="2.8" rx="1" fill="#fef08a" fillOpacity="0.7" />
            <rect x="144" y="58.5" width="22" height="2.8" rx="1" fill="#fef08a" fillOpacity="0.65" />
            <rect x="172" y="58.5" width="24" height="2.8" rx="1" fill="#bae6fd" fillOpacity="0.7" />
            <rect x="202" y="58.5" width="22" height="2.8" rx="1" fill="#fef08a" fillOpacity="0.55" />

            {/* Aft Deck Compact Crane / Rail Accent */}
            <path d="M76 69 V62 H92" stroke="#bae6fd" strokeOpacity="0.6" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M84 68 L94 56 L104 59" stroke="#7dd3fc" strokeOpacity="0.65" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />

            {/* Sculpted Flared Hull */}
            <path
              d="M68 68 L266 68 C279 68 291 71 298 78 L286 90 L76 90 C71 84 69 76 68 68 Z"
              fill="url(#cirrus-hull-grad)"
              stroke="#38bdf8"
              strokeOpacity="0.55"
              strokeWidth="1.1"
            />

            {/* Crisp White/Sky Sheer Accent Stripe */}
            <path
              d="M70 72 L274 72 C282 72 289 74 294 78"
              stroke="#e0f2fe"
              strokeOpacity="0.75"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            {/* Subtle Cyan Signature Accent Line */}
            <path
              d="M73 76.5 L286 76.5"
              stroke="#38bdf8"
              strokeOpacity="0.55"
              strokeWidth="1"
              strokeLinecap="round"
            />
            {/* Lower Hull Portholes */}
            <circle cx="132" cy="80.5" r="1.6" fill="#fef08a" fillOpacity="0.8" />
            <circle cx="146" cy="80.5" r="1.6" fill="#fef08a" fillOpacity="0.8" />
            <circle cx="160" cy="80.5" r="1.6" fill="#bae6fd" fillOpacity="0.75" />
            <circle cx="174" cy="80.5" r="1.6" fill="#fef08a" fillOpacity="0.7" />
            <circle cx="188" cy="80.5" r="1.6" fill="#bae6fd" fillOpacity="0.75" />

            {/* Antifouling Waterline Accent Stripe */}
            <path
              d="M77 88.5 L287 88.5"
              stroke="#fb7185"
              strokeOpacity="0.72"
              strokeWidth="1.8"
              strokeLinecap="round"
            />

            {/* Starboard Green Navigation Light */}
            <circle cx="230" cy="52" r="6" fill="url(#cirrus-stbd-glow)" />
            <circle cx="230" cy="52" r="1.8" fill="#6ee7b7" />

            {/* Crisp Bow Wave & Spray */}
            <path
              d="M276 89 Q294 84 307 88"
              stroke="#e0f2fe"
              strokeOpacity="0.75"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M286 84 Q298 78 308 82"
              stroke="#bae6fd"
              strokeOpacity="0.55"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <circle cx="305" cy="79" r="1.2" fill="#e0f2fe" fillOpacity="0.7" />
            <circle cx="310" cy="83" r="0.9" fill="#bae6fd" fillOpacity="0.6" />
          </svg>
        </div>
        {/* Front Wave */}
        <svg
          className="absolute bottom-0 left-0 w-[200%] h-20 sm:h-28 animate-wave-fast opacity-30"
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
        >
          <path
            d="M0,104 C180,64 360,144 540,104 C720,64 900,144 1080,104 C1260,64 1350,124 1440,104 L1440,160 L0,160 Z"
            fill="#0ea5e9"
          />
        </svg>
      </div>

      {/* Subtle Nautical Brand Mark (Top-Left, balanced with Language Toggle) */}
      <div className="absolute top-5 left-6 z-20 hidden sm:flex items-center gap-2 text-[11px] font-mono tracking-wider text-sky-200/70 select-none pointer-events-none">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span>CIRRUS MARINE • INVENTORY &amp; WAREHOUSE OPERATIONS</span>
      </div>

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

      <div className="w-full max-w-5xl relative z-10 animate-scale-up">
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/20 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[480px] sm:min-h-[520px]">
          {/* Left Marine Showcase Panel */}
          <div className="lg:col-span-6 bg-gradient-to-br from-[#0B192C] via-[#122640] to-[#0E3359] text-white p-8 sm:p-10 lg:p-11 flex flex-col justify-between relative overflow-hidden">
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
              {/* Official Cirrus Group Logo Badge */}
              <div className="inline-flex items-center bg-white rounded-xl px-3.5 py-2 shadow-lg shadow-slate-950/25 ring-1 ring-white/20 mb-6">
                <img
                  src="/cirrus-group-logo.png"
                  alt="Cirrus Group"
                  className="h-7 sm:h-8 w-auto object-contain select-none"
                />
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-sky-300/90 mb-2">
                {t.brandSubtitle}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display leading-tight">
                {t.brandTitle}
              </h1>
              <p className="text-sm text-slate-300/90 mt-2.5 leading-relaxed max-w-md">
                {t.systemDescription}
              </p>
            </div>

            <div className="relative z-10 mt-7 space-y-2.5 hidden lg:block">
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white/[0.045] border border-white/10 backdrop-blur-sm">
                <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-400/25 flex items-center justify-center text-sky-300 shrink-0 mt-0.5">
                  <Boxes className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white">{t.navProducts}</div>
                  <p className="text-[11px] text-slate-300/80 mt-0.5 leading-snug">
                    {language === 'en'
                      ? 'Track real-time balances, lot quantities, and reorder thresholds.'
                      : 'ตรวจสอบยอดคงเหลือ จุดสั่งซื้อ และสต็อกแยกตามล็อตแบบเรียลไทม์'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white/[0.045] border border-white/10 backdrop-blur-sm">
                <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-400/25 flex items-center justify-center text-sky-300 shrink-0 mt-0.5">
                  <ArrowLeftRight className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white">{t.navMovements}</div>
                  <p className="text-[11px] text-slate-300/80 mt-0.5 leading-snug">
                    {language === 'en'
                      ? 'Full audit trail for issues, returns, receipts, and stock approvals.'
                      : 'เบิก–รับคืน–รับเข้า–ปรับยอด พร้อมระบบตรวจสอบและอนุมัติครบวงจร'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white/[0.045] border border-white/10 backdrop-blur-sm">
                <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-400/25 flex items-center justify-center text-sky-300 shrink-0 mt-0.5">
                  <BellRing className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white">{t.navAlerts}</div>
                  <p className="text-[11px] text-slate-300/80 mt-0.5 leading-snug">
                    {language === 'en'
                      ? 'Automatic low-stock detection and email alerts for your team.'
                      : 'แจ้งเตือนสินค้าใกล้หมดอัตโนมัติไปยังผู้รับผิดชอบได้ทันเวลา'}
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-6 pt-4 border-t border-white/10 text-[11px] text-slate-400/85 hidden lg:block">
              Cirrus Marine Engineering · Internal Tool
            </div>
          </div>

          {/* Right Clean Form Panel */}
          <div className="lg:col-span-6 p-8 sm:p-10 lg:p-12 bg-white flex flex-col justify-center">
            <div className="mb-7">
              <h2 className="text-2xl sm:text-[26px] font-bold text-slate-900 tracking-tight">
                {t.loginWelcome}
              </h2>
              <p className="text-sm text-slate-500 mt-1.5">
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

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="login-username" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.loginEmailLabel}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    id="login-username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.loginEmailPlaceholder}
                    className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.loginPasswordLabel}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.loginPasswordPlaceholder}
                    className="w-full pl-10 pr-11 py-3 bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    title={showPassword ? t.loginHidePassword : t.loginShowPassword}
                    aria-label={showPassword ? t.loginHidePassword : t.loginShowPassword}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 bg-[#0B192C] hover:bg-[#142a47] text-white font-semibold rounded-xl shadow-md shadow-slate-900/10 flex items-center justify-center gap-2 transition-all active:scale-[0.985] disabled:opacity-60 disabled:cursor-not-allowed text-sm cursor-pointer"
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

            <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{t.loginFooterPolicy}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
