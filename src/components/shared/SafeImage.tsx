import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  darkFallback?: boolean;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  darkFallback = false,
  loading = 'eager',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 p-6 text-center ${
          darkFallback
            ? 'bg-gradient-to-br from-[#231F1C] via-[#171513] to-[#2B201A] text-[#C8BEB0]'
            : 'bg-gradient-to-br from-[#ECE8E0] via-[#E2DDD4] to-[#D6D0C6] text-[#57524A]'
        } ${className}`}
      >
        <ImageOff className="w-6 h-6 opacity-60" />
        {fallbackLabel && <span className="text-xs font-medium tracking-wide">{fallbackLabel}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
