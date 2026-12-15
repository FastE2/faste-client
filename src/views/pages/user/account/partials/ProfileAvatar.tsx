'use client';

import type React from 'react';
import { useState, useEffect, useRef } from 'react';
import { User, Camera } from 'lucide-react';
import Image from 'next/image';

type TProps = {
  avatar: string | File | null;
  onChange?: (file: File) => void;
};

export function ProfileAvatar({ avatar, onChange }: TProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (avatar instanceof File) {
      const url = URL.createObjectURL(avatar);
      setPreviewUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    } else if (typeof avatar === 'string' && avatar.trim() !== '') {
      setPreviewUrl(avatar);
    } else {
      setPreviewUrl(null);
    }
  }, [avatar]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && onChange) {
      onChange(file);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <div className="relative group">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          aria-label="Thay đổi ảnh đại diện"
          className="relative h-24 w-24 rounded-full bg-muted flex items-center justify-center overflow-hidden border-2 border-border ring-4 ring-muted/40 transition-all group-hover:ring-primary/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {previewUrl ? (
            <Image
              fill
              sizes="96px"
              src={previewUrl}
              alt="Ảnh đại diện"
              className="object-cover"
              unoptimized={previewUrl.startsWith('blob:')}
            />
          ) : (
            <User className="w-10 h-10 text-muted-foreground" />
          )}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Camera className="h-5 w-5 text-white" />
          </div>
        </button>

        <button
          type="button"
          aria-label="Tải ảnh lên"
          onClick={() => inputRef.current?.click()}
          className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <Camera className="w-3.5 h-3.5" />
        </button>

        <input
          ref={inputRef}
          id="avatar-upload"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageUpload}
        />
      </div>

      <div className="text-center sm:text-left space-y-1">
        <p className="text-sm font-medium text-foreground">Ảnh đại diện</p>
        <p className="text-xs text-muted-foreground">
          Định dạng JPG, PNG, WebP • Dung lượng tối đa 2MB
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="text-xs font-medium text-primary hover:underline cursor-pointer"
        >
          Chọn ảnh mới
        </button>
      </div>
    </div>
  );
}
