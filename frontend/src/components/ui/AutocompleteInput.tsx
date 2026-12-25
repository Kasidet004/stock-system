import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';

export interface AutocompleteOption {
  id: string;
  label: string;
  sublabel?: string;
  badge?: string;
}

interface AutocompleteInputProps {
  value: string;
  onChange: (val: string) => void;
  onSelect: (option: AutocompleteOption) => void;
  options: AutocompleteOption[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * Free-text input with a Portal-rendered searchable suggestion popover.
 * Users can pick an existing record for auto-fill OR type any custom value.
 */
export const AutocompleteInput: React.FC<AutocompleteInputProps> = ({
  value,
  onChange,
  onSelect,
  options,
  placeholder,
  required = false,
  disabled = false,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const inputWrapRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; width: number; openUp: boolean }>({
    top: 0,
    left: 0,
    width: 0,
    openUp: false,
  });

  const q = value.trim().toLowerCase();
  const filtered =
    isFiltering && q
      ? options.filter(
          (o) =>
            o.label.toLowerCase().includes(q) ||
            (o.sublabel && o.sublabel.toLowerCase().includes(q)) ||
            (o.badge && o.badge.toLowerCase().includes(q)),
        )
      : options;

  const updatePosition = useCallback(() => {
    const el = inputWrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const estHeight = Math.min(filtered.length * 46 + 12, 224);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estHeight + 12 && rect.top > estHeight;
    setPos({
      top: openUp ? rect.top - 5 : rect.bottom + 5,
      left: rect.left,
      width: rect.width,
      openUp,
    });
  }, [filtered.length]);

  useEffect(() => {
    if (!open) return;
    updatePosition();
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        inputWrapRef.current &&
        !inputWrapRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey, true);
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey, true);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [open, updatePosition]);

  const showMenu = open && !disabled && filtered.length > 0;

  return (
    <div ref={inputWrapRef} className="relative">
      <input
        type="text"
        required={required}
        disabled={disabled}
        autoComplete="off"
        value={value}
        onFocus={() => {
          if (options.length > 0) {
            setIsFiltering(false);
            setOpen(true);
          }
        }}
        onChange={(e) => {
          onChange(e.target.value);
          setIsFiltering(true);
          if (options.length > 0) setOpen(true);
        }}
        placeholder={placeholder}
        className={`w-full h-10 pl-3 ${
          options.length > 0 ? 'pr-8' : 'pr-3'
        } text-sm bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 text-slate-800 placeholder-slate-400 transition-all ${className}`}
      />
      {options.length > 0 && !disabled && (
        <button
          type="button"
          tabIndex={-1}
          onClick={() => {
            setIsFiltering(false);
            setOpen((prev) => !prev);
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-sky-600 cursor-pointer"
          aria-label="Toggle suggestions"
        >
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-150 ${
              showMenu ? 'rotate-180 text-sky-600' : ''
            }`}
          />
        </button>
      )}

      {showMenu &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: 'fixed',
              top: pos.openUp ? undefined : pos.top,
              bottom: pos.openUp ? window.innerHeight - pos.top : undefined,
              left: pos.left,
              width: Math.max(pos.width, 230),
            }}
            className="z-[90] bg-white rounded-xl border border-slate-200/90 shadow-xl ring-1 ring-slate-900/5 p-1.5 max-h-56 overflow-y-auto animate-fadeIn"
          >
            {filtered.map((opt) => {
              const isCurrent = opt.label.trim().toLowerCase() === q;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onSelect(opt);
                    setIsFiltering(false);
                    setOpen(false);
                  }}
                  className={`w-full px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isCurrent ? 'bg-sky-50 text-[#0B192C]' : 'hover:bg-sky-50/70'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className={`text-xs sm:text-sm truncate ${isCurrent ? 'font-bold text-[#0B192C]' : 'font-medium text-slate-800'}`}>
                      {opt.label}
                    </div>
                    {opt.sublabel && (
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        {opt.sublabel}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {opt.badge && (
                      <span className="px-1.5 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200/80 text-[10px] font-mono font-bold">
                        {opt.badge}
                      </span>
                    )}
                    {isCurrent && <Check className="w-3.5 h-3.5 text-sky-600" />}
                  </div>
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </div>
  );
};
