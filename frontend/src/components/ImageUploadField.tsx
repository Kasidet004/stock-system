import React, { useState, useEffect, useRef } from 'react';
import { api } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { Upload, X, RefreshCw, Image as ImageIcon, AlertCircle } from 'lucide-react';

/**
 * Compress & resize image client-side using canvas (max 1200px, quality 0.82)
 * to save server disk space and speed up uploads while keeping crisp quality.
 */
async function compressImageFile(file: File, maxDim = 1200, quality = 0.82): Promise<File> {
  if (file.type === 'image/gif') return file;
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width <= maxDim && height <= maxDim && file.size <= 350 * 1024) {
        resolve(file);
        return;
      }
      if (width > height && width > maxDim) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else if (height > maxDim) {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, '');
          resolve(new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' }));
        },
        'image/jpeg',
        quality,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

interface AuthImageProps {
  storageKey?: string | null;
  alt: string;
  className?: string;
}

/**
 * Displays an image stored on GET /api/v1/ems/inventory/uploads/{storageKey}
 * with JWT Bearer authentication.
 */
export const AuthImage: React.FC<AuthImageProps> = ({ storageKey, alt, className = '' }) => {
  const [src, setSrc] = useState<string>('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);
    setSrc('');
    if (!storageKey) {
      return;
    }
    api.fetchInventoryImageUrl(storageKey)
      .then((url) => {
        if (active) setSrc(url);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [storageKey]);

  if (!storageKey || failed || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-100 text-slate-400 ${className}`}
      >
        <ImageIcon className="w-5 h-5" />
      </div>
    );
  }

  return <img src={src} alt={alt} className={className} />;
};

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (storageKey: string) => void;
  disabled?: boolean;
  hint?: string;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  disabled = false,
  hint,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const inputRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    e.target.value = '';
    if (!rawFile) return;

    if (!/^image\/(jpeg|png|webp|gif)$/i.test(rawFile.type)) {
      setError(isEn ? 'Only JPG, PNG, WebP, or GIF images are supported.' : 'รองรับเฉพาะไฟล์รูป JPG, PNG, WebP หรือ GIF');
      return;
    }
    if (rawFile.size > 20 * 1024 * 1024) {
      setError(isEn ? 'Raw image file exceeds 20 MB.' : 'ไฟล์รูปต้นฉบับมีขนาดเกิน 20 MB');
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const compressed = await compressImageFile(rawFile);
      if (!mountedRef.current) return;
      if (compressed.size > 5 * 1024 * 1024) {
        setError(isEn ? 'Image exceeds the 5 MB limit.' : 'ไฟล์รูปมีขนาดเกิน 5 MB');
        return;
      }
      const res = await api.uploadInventoryImage(compressed);
      if (!mountedRef.current) return;
      onChange(res.storageKey);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(err instanceof Error ? err.message : isEn ? 'Upload failed' : 'อัปโหลดรูปไม่สำเร็จ');
    } finally {
      if (mountedRef.current) {
        setUploading(false);
      }
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
        <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
        <span>{label}</span>
      </label>

      <div className="flex items-center gap-3">
        {value ? (
          <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-50">
            <AuthImage storageKey={value} alt={label} className="w-full h-full object-cover" />
            {!disabled && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="absolute top-1 right-1 p-0.5 rounded-full bg-slate-900/75 text-white hover:bg-rose-600 transition-colors cursor-pointer"
                title={isEn ? 'Remove image' : 'ลบรูปภาพ'}
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        ) : null}

        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileSelected}
              disabled={disabled || uploading}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={disabled || uploading}
              className="px-3 py-2 rounded-xl bg-slate-50 hover:bg-sky-50 text-slate-700 hover:text-sky-700 border border-slate-200/90 hover:border-sky-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
            >
              {uploading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-sky-600" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>
                {uploading
                  ? isEn ? 'Compressing & uploading...' : 'กำลังย่อและอัปโหลด...'
                  : value
                  ? isEn ? 'Change Image' : 'เปลี่ยนรูปภาพ'
                  : isEn ? 'Upload Image' : 'เลือกรูปภาพอัปโหลด'}
              </span>
            </button>
          </div>
          {hint && <p className="text-[11px] text-slate-400">{hint}</p>}
        </div>
      </div>

      {error && (
        <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1">
          <AlertCircle className="w-3 h-3 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};
