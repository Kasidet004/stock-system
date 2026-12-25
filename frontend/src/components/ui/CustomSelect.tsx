import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, Search } from 'lucide-react';

export interface CustomSelectOption {
  value: string;
  label: string;
  sublabel?: string;
  badge?: string;
  badgeTone?: 'sky' | 'amber' | 'emerald' | 'rose' | 'slate';
  icon?: React.ReactNode;
}

interface CustomSelectProps {
  value: string;
  options: CustomSelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  title?: string;
  className?: string;
  size?: 'sm' | 'md';
  searchable?: boolean;
}

const BADGE_CLASSES: Record<NonNullable<CustomSelectOption['badgeTone']>, string> = {
  sky: 'bg-sky-50 text-sky-700 border-sky-200/80',
  amber: 'bg-amber-50 text-amber-700 border-amber-200/80',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  rose: 'bg-rose-50 text-rose-700 border-rose-200/80',
  slate: 'bg-slate-100 text-slate-600 border-slate-200/80',
};

export const CustomSelect: React.FC<CustomSelectProps> = ({
  value,
  options,
  onChange,
  placeholder = 'เลือก...',
  disabled = false,
  title,
  className = '',
  size = 'md',
  searchable,
}) => {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; width: number; openUp: boolean }>({
    top: 0,
    left: 0,
    width: 0,
    openUp: false,
  });

  const selected = options.find((o) => o.value === value) || null;
  const showSearch = searchable ?? options.length > 8;

  const q = searchQuery.trim().toLowerCase();
  const visibleOptions =
    showSearch && q
      ? options.filter(
          (o) =>
            o.label.toLowerCase().includes(q) ||
            (o.sublabel && o.sublabel.toLowerCase().includes(q)) ||
            (o.badge && o.badge.toLowerCase().includes(q)),
        )
      : options;

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const estimatedHeight = Math.min(options.length * 44 + (showSearch ? 52 : 12), 280);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estimatedHeight + 12 && rect.top > estimatedHeight;
    setPos({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left: rect.left,
      width: rect.width,
      openUp,
    });
  }, [options.length, showSearch]);

  useEffect(() => {
    if (!open) {
      setSearchQuery('');
      return;
    }
    updatePosition();
    if (showSearch) {
      requestAnimationFrame(() => searchInputRef.current?.focus());
    }
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    const handleReposition = () => updatePosition();

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [open, updatePosition, showSearch]);

  const heightCls = size === 'sm' ? 'h-9 px-2.5 text-xs rounded-lg' : 'h-10 px-3 text-xs sm:text-sm rounded-xl';

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        title={title}
        onClick={() => {
          if (disabled) return;
          setOpen((prev) => !prev);
        }}
        className={`w-full text-left bg-white border flex items-center justify-between gap-2 transition-all ${heightCls} ${
          disabled
            ? 'bg-slate-100 border-slate-200/80 text-slate-500 cursor-not-allowed'
            : open
              ? 'border-sky-500 ring-2 ring-sky-500/20 text-slate-900 cursor-pointer'
              : 'border-slate-200/90 hover:border-slate-300 text-slate-800 cursor-pointer'
        } ${className}`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {selected?.icon && <span className="shrink-0 text-sky-600">{selected.icon}</span>}
          {selected?.badge && (
            <span
              className={`shrink-0 px-1.5 py-0.5 rounded-md border text-[10px] font-mono font-bold ${
                BADGE_CLASSES[selected.badgeTone || 'sky']
              }`}
            >
              {selected.badge}
            </span>
          )}
          <span className={`truncate font-medium ${selected ? 'text-slate-800' : 'text-slate-400'}`}>
            {selected ? selected.label : placeholder}
          </span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-sky-600' : ''
          }`}
        />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: 'fixed',
              top: pos.openUp ? undefined : pos.top,
              bottom: pos.openUp ? window.innerHeight - pos.top : undefined,
              left: pos.left,
              width: Math.max(pos.width, 200),
            }}
            className="z-[90] bg-white rounded-xl border border-slate-200/90 shadow-xl ring-1 ring-slate-900/5 overflow-hidden animate-fadeIn flex flex-col"
          >
            {showSearch && (
              <div className="p-2 border-b border-slate-100 bg-slate-50/70">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="พิมพ์เพื่อค้นหา..."
                    className="w-full h-8 pl-8 pr-2.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800"
                  />
                </div>
              </div>
            )}
            <div className="p-1.5 max-h-60 overflow-y-auto">
              {visibleOptions.length === 0 ? (
                <div className="px-3 py-4 text-center text-xs text-slate-400">ไม่พบรายการที่ตรงกัน</div>
              ) : (
                visibleOptions.map((opt) => {
                  const isSelected = opt.value === value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                      }}
                      className={`w-full px-2.5 py-2 rounded-lg text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-sky-50 text-[#0B192C]'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        {opt.icon && (
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'bg-sky-100 text-sky-700'
                                : 'bg-slate-100/90 text-slate-500'
                            }`}
                          >
                            {opt.icon}
                          </span>
                        )}
                        {opt.badge && !opt.icon && (
                          <span
                            className={`shrink-0 px-1.5 py-0.5 rounded-md border text-[11px] font-mono font-bold ${
                              BADGE_CLASSES[opt.badgeTone || 'sky']
                            }`}
                          >
                            {opt.badge}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-xs sm:text-sm truncate ${
                                isSelected ? 'font-bold text-[#0B192C]' : 'font-medium text-slate-800'
                              }`}
                            >
                              {opt.label}
                            </span>
                            {opt.badge && opt.icon && (
                              <span
                                className={`shrink-0 px-1.5 py-0.5 rounded-md border text-[10px] font-mono font-bold ${
                                  BADGE_CLASSES[opt.badgeTone || 'sky']
                                }`}
                              >
                                {opt.badge}
                              </span>
                            )}
                          </div>
                          {opt.sublabel && (
                            <div className="text-[11px] text-slate-400 truncate mt-0.5">
                              {opt.sublabel}
                            </div>
                          )}
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-sky-600 shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};
