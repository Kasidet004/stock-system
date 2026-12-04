import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Search, Check, ChevronDown, RefreshCw, X, Box, Tag, Plus } from 'lucide-react';
import { api } from '../lib/api';
import type { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';

export interface ProductComboboxProps {
  value: string; // selected product ID
  onChange: (product: Product | null) => void;
  initialProduct?: Product | null;
  fallbackProducts?: Product[];
  disabledProductIds?: string[];
  disabled?: boolean;
  required?: boolean;
  label?: string;
  onCreateProductRequested?: (query: string) => void;
}

export const ProductCombobox: React.FC<ProductComboboxProps> = ({
  value,
  onChange,
  initialProduct,
  fallbackProducts = [],
  disabledProductIds = [],
  disabled = false,
  required = false,
  label,
  onCreateProductRequested,
}) => {
  const { t, language } = useLanguage();
  const disabledIdSet = new Set(disabledProductIds.filter((id) => id && id !== value));
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(initialProduct || null);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [popoverStyle, setPopoverStyle] = useState<React.CSSProperties>({});

  const updatePopoverPosition = useCallback(() => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUpward = spaceBelow < 220 && spaceAbove > spaceBelow;

    if (openUpward) {
      setPopoverStyle({
        position: 'fixed',
        left: rect.left,
        width: rect.width,
        bottom: window.innerHeight - rect.top + 6,
        maxHeight: Math.min(260, Math.max(140, spaceAbove)),
        zIndex: 9999,
      });
    } else {
      setPopoverStyle({
        position: 'fixed',
        left: rect.left,
        width: rect.width,
        top: rect.bottom + 6,
        maxHeight: Math.min(260, Math.max(140, spaceBelow)),
        zIndex: 9999,
      });
    }
  }, []);

  // Sync selected product from props
  useEffect(() => {
    if (initialProduct && initialProduct.id === value) {
      setSelectedProduct(initialProduct);
    } else if (value) {
      const foundInFallback = fallbackProducts.find((p) => p.id === value);
      if (foundInFallback) {
        setSelectedProduct(foundInFallback);
      } else if (!selectedProduct || selectedProduct.id !== value) {
        // Fetch single product stock to get info if not available
        api.searchProducts({ q: value, limit: 1, status: 'active' })
          .then((res) => {
            if (res.items.length > 0) {
              setSelectedProduct(res.items[0]);
            }
          })
          .catch(() => {});
      }
    } else {
      setSelectedProduct(null);
    }
  }, [value, initialProduct, fallbackProducts]);

  // Click outside listener (supports portaled dropdown)
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        (!dropdownRef.current || !dropdownRef.current.contains(target))
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keep fixed portal dropdown anchored on open, resize, or parent scroll
  useEffect(() => {
    if (!isOpen) return;
    updatePopoverPosition();

    const handleScrollOrResize = (e: Event) => {
      if (dropdownRef.current && e.target instanceof Node && dropdownRef.current.contains(e.target)) {
        return;
      }
      updatePopoverPosition();
    };

    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    return () => {
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen, updatePopoverPosition]);

  // Debounced search
  useEffect(() => {
    if (!isOpen) return;

    if (!query.trim()) {
      const activeFallbacks = fallbackProducts.filter((p) => p.isActive !== false);
      if (activeFallbacks.length > 0) {
        setSearchResults(activeFallbacks.slice(0, 30));
        return;
      }
      let cancelled = false;
      setLoading(true);
      api.searchProducts({ limit: 50, status: 'active' })
        .then((res) => {
          if (!cancelled) {
            setSearchResults(res.items);
          }
        })
        .catch((err) => {
          console.error('Failed to load initial products in combobox', err);
        })
        .finally(() => {
          if (!cancelled) {
            setLoading(false);
          }
        });
      return () => {
        cancelled = true;
      };
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.searchProducts({
          q: query.trim(),
          limit: 30,
          status: 'active',
        });
        setSearchResults(res.items);
        setHighlightedIndex(0);
      } catch (err) {
        console.error('Failed to search products in combobox', err);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query, isOpen, fallbackProducts]);

  const handleSelect = (product: Product) => {
    if (disabledIdSet.has(product.id)) return;
    setSelectedProduct(product);
    onChange(product);
    setIsOpen(false);
    setQuery('');
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedProduct(null);
    onChange(null);
    setQuery('');
    setIsOpen(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1 < searchResults.length ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : searchResults.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (searchResults[highlightedIndex]) {
        handleSelect(searchResults[highlightedIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      e.nativeEvent.stopImmediatePropagation();
      setIsOpen(false);
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      {/* Selected Product Card or Search Input */}
      {selectedProduct && !isOpen ? (
        <div
          onClick={() => {
            if (!disabled) {
              setIsOpen(true);
              setTimeout(() => inputRef.current?.focus(), 50);
            }
          }}
          className={`p-2.5 bg-slate-50/80 hover:bg-slate-100/70 border rounded-xl flex items-center justify-between transition-all cursor-pointer ${
            disabled ? 'opacity-70 cursor-not-allowed border-slate-200' : 'border-slate-200/90 hover:border-sky-400'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 border border-sky-200/70 flex items-center justify-center shrink-0">
              <Box className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-slate-800 text-sm truncate flex items-center gap-2">
                <span>{selectedProduct.partName}</span>
                {selectedProduct.partNo && (
                  <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 shrink-0">
                    {selectedProduct.partNo}
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                {selectedProduct.categoryName && (
                  <span className="flex items-center gap-1">
                    <Tag className="w-3 h-3 text-slate-400" />
                    {selectedProduct.categoryName}
                  </span>
                )}
                {selectedProduct.categoryName && selectedProduct.brandName && <span>•</span>}
                {selectedProduct.brandName && (
                  <span>{t.comboboxBrand}: {selectedProduct.brandName}</span>
                )}
              </div>
            </div>
          </div>

          {!disabled && (
            <div className="flex items-center gap-1.5 shrink-0 ml-2">
              <button
                type="button"
                onClick={handleClear}
                title={language === 'en' ? 'Change product' : 'เปลี่ยนสินค้า'}
                className="px-2 py-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-200/80 rounded-md transition-colors cursor-pointer"
              >
                {language === 'en' ? 'Change' : 'เปลี่ยน'}
              </button>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </div>
          )}
        </div>
      ) : (
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin text-sky-500" />
            ) : (
              <Search className="w-4 h-4" />
            )}
          </div>
          <input
            ref={inputRef}
            type="text"
            disabled={disabled}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={t.comboboxPlaceholder}
            className="w-full pl-10 pr-9 py-2 text-sm rounded-xl border border-slate-200/90 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all bg-white placeholder-slate-400 text-slate-800"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Dropdown Results Popover (Portaled to escape modal overflow clipping) */}
      {isOpen && typeof document !== 'undefined' && createPortal(
        <div
          ref={dropdownRef}
          style={popoverStyle}
          className="bg-white border border-slate-200/90 rounded-xl shadow-2xl ring-1 ring-slate-900/5 divide-y divide-slate-100 overflow-y-auto"
        >
          {loading && searchResults.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-sky-500" />
              <span>{t.loading}</span>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="p-4 text-center space-y-2.5">
              <div className="text-xs text-slate-400">{t.comboboxNoResults}</div>
              {onCreateProductRequested && (
                <button
                  type="button"
                  onClick={() => {
                    const q = query.trim();
                    setIsOpen(false);
                    onCreateProductRequested(q);
                  }}
                  className="w-full px-3 py-2 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-sky-200"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>
                    {query.trim()
                      ? `${t.quickAddProductFromSearch} "${query.trim()}"`
                      : t.comboboxQuickCreateDefault}
                  </span>
                </button>
              )}
            </div>
          ) : (
            <>
              {searchResults.map((product, idx) => {
                const isSelected = selectedProduct?.id === product.id;
                const isDisabledOption = disabledIdSet.has(product.id);
                const isHighlighted = !isDisabledOption && idx === highlightedIndex;

                return (
                  <div
                    key={product.id}
                    onClick={() => {
                      if (!isDisabledOption) handleSelect(product);
                    }}
                    onMouseEnter={() => {
                      if (!isDisabledOption) setHighlightedIndex(idx);
                    }}
                    aria-disabled={isDisabledOption}
                    className={`p-3 transition-colors flex items-center justify-between gap-3 ${
                      isDisabledOption
                        ? 'opacity-55 bg-slate-50/70 cursor-not-allowed'
                        : `cursor-pointer ${isHighlighted ? 'bg-sky-50/70' : 'hover:bg-slate-50'}`
                    } ${isSelected ? 'bg-sky-50 border-l-2 border-sky-500' : ''}`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-xs text-slate-800 truncate flex items-center gap-2">
                        <span className="truncate">{product.partName}</span>
                        {product.partNo && (
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0 font-medium">
                            {product.partNo}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-1 truncate">
                        {product.categoryName && <span>{t.comboboxCategory}: {product.categoryName}</span>}
                        {product.categoryName && product.brandName && <span>•</span>}
                        {product.brandName && <span>{t.comboboxBrand}: {product.brandName}</span>}
                      </div>
                    </div>

                    {isDisabledOption ? (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-600 shrink-0">
                        {language === 'en' ? 'Selected' : 'เลือกแล้ว'}
                      </span>
                    ) : (
                      isSelected && <Check className="w-4 h-4 text-sky-600 shrink-0" />
                    )}
                  </div>
                );
              })}
              {onCreateProductRequested && (
                <div className="p-2 bg-slate-50 border-t border-slate-100 sticky bottom-0">
                  <button
                    type="button"
                    onClick={() => {
                      const q = query.trim();
                      setIsOpen(false);
                      onCreateProductRequested(q);
                    }}
                    className="w-full px-2.5 py-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800 hover:bg-sky-100/70 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {query.trim()
                        ? `${t.quickAddProductFromSearch} "${query.trim()}"`
                        : t.comboboxQuickCreateDefault}
                    </span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>,
        document.body,
      )}
    </div>
  );
};
