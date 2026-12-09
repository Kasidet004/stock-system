import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export interface UnsavedChangesDialogProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirmDiscard: () => void;
}

/**
 * Confirmation dialog shown when a user attempts to close a modal
 * that contains unsaved form edits.
 */
export const UnsavedChangesDialog: React.FC<UnsavedChangesDialogProps> = ({
  isOpen,
  onCancel,
  onConfirmDiscard,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onCancel]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-[2px] animate-fadeIn"
      onClick={(e) => {
        e.stopPropagation();
        onCancel();
      }}
    >
      <div
        className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border border-slate-200 overflow-hidden animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900">
              {isEn ? 'Discard unsaved changes?' : 'ยังไม่ได้บันทึกข้อมูล'}
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              {isEn
                ? 'You have unsaved entries in this form. Closing now will discard what you typed.'
                : 'คุณมีข้อมูลที่กำลังกรอกค้างไว้ หากปิดหน้าต่างตอนนี้ข้อมูลที่กรอกจะหายไป ต้องการปิดใช่หรือไม่?'}
            </p>
          </div>
        </div>
        <div className="px-5 py-3 bg-slate-50/90 border-t border-slate-100 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            {isEn ? 'Keep Editing' : 'กรอกข้อมูลต่อ'}
          </button>
          <button
            type="button"
            onClick={onConfirmDiscard}
            className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            {isEn ? 'Discard & Close' : 'ทิ้งข้อมูลและปิด'}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
