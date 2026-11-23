import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Check, ChevronDown, RefreshCw, X, Box, Tag } from 'lucide-react';
import { api } from '../lib/api';
import type { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';

export interface ProductComboboxProps {
  value: string; // selected product ID
  onChange: (product: Product | null) => void;
  initialProduct?: Product | null;
  fallbackProducts?: Product[];
  disabled?: boolean;
  required?: boolean;
  label?: string;
}

export const ProductCombobox: React.FC<ProductComboboxProps> = ({
  value,
  onChange,
  initialProduct,
  fallbackProducts = [],
  disabled = false,
  required = false,
  label,
}) => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(initialProduct || null);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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
        api.searchProducts({ q: value, limit: 1 })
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

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (!isOpen) return;

    if (!query.trim()) {
      setSearchResults(fallbackProducts.slice(0, 20));
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.searchProducts({
          q: query.trim(),
          limit: 20,
        });
        setSearchResults(res.items);
        setHighlightedIndex(0);
      } catch (err) {
        console.error('Failed to search products in combobox', err);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query, isOpen, fallbackProducts]);

  const handleSelect = (product: Product) => {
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
          className={`p-3 bg-slate-50 hover:bg-slate-100/80 border rounded-xl flex items-center justify-between transition-all cursor-pointer ${
            disabled ? 'opacity-70 cursor-not-allowed border-slate-200' : 'border-slate-300 hover:border-sky-400'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-600 border border-sky-500/20 flex items-center justify-center shrink-0">
              <Box className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-slate-800 text-sm truncate flex items-center gap-2">
                <span>{selectedProduct.partName}</span>
                {selectedProduct.partNo && (
                  <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 shrink-0">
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
                <span>•</span>
                <span>
                  {t.prodTotalOnHand}: <strong className="text-slate-700 font-mono">{selectedProduct.quantityOnHand}</strong> {selectedProduct.unitAbbreviation || t.itemsUnit}
                </span>
              </div>
            </div>
          </div>

          {!disabled && (
            <div className="flex items-center gap-1.5 shrink-0 ml-2">
              <button
                type="button"
                onClick={handleClear}
                title="เปลี่ยนสินค้า"
                className="px-2 py-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-200/80 rounded-md transition-colors"
              >
                เปลี่ยน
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
            placeholder="พิมพ์ชื่อสินค้า, รหัสพัสดุ (Part No.), ยี่ห้อ หรือ บาร์โค้ด..."
            className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all bg-white placeholder-slate-400 text-slate-800"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Dropdown Results Popover */}
      {isOpen && (
        <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden divide-y divide-slate-100 max-h-64 overflow-y-auto">
          {loading && searchResults.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-sky-500" />
              <span>กำลังค้นหาสินค้าจากฐานข้อมูล...</span>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">
              ไม่พบสินค้าที่ตรงกับ &quot;{query}&quot;
            </div>
          ) : (
            searchResults.map((product, idx) => {
              const isSelected = selectedProduct?.id === product.id;
              const isHighlighted = idx === highlightedIndex;
              const onHandNum = parseFloat(product.quantityOnHand || '0');
              const isOutOfStock = onHandNum <= 0;

              return (
                <div
                  key={product.id}
                  onClick={() => handleSelect(product)}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={`p-3 transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                    isHighlighted ? 'bg-sky-50/70' : 'hover:bg-slate-50'
                  } ${isSelected ? 'bg-sky-50 border-l-2 border-sky-500' : ''}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-xs text-slate-800 truncate flex items-center gap-1.5">
                      <span>{product.partName}</span>
                      {product.partNo && (
                        <span className="font-mono text-[10px] px-1 py-0.2 rounded bg-slate-100 text-slate-600 shrink-0">
                          {product.partNo}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5 truncate">
                      {product.categoryName && <span>หมวด: {product.categoryName}</span>}
                      {product.brandName && <span>แบรนด์: {product.brandName}</span>}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div
                      className={`text-xs font-mono font-semibold ${
                        isOutOfStock ? 'text-rose-500' : 'text-slate-700'
                      }`}
                    >
                      {product.quantityOnHand} {product.unitAbbreviation || t.itemsUnit}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {isOutOfStock ? 'หมดสต็อก' : 'คงเหลือ'}
                    </div>
                  </div>

                  {isSelected && <Check className="w-4 h-4 text-sky-600 shrink-0" />}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
